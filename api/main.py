import os, sqlite3, hashlib, secrets, time, statistics
from typing import Literal
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel, Field

app = FastAPI(title="AthleTech")
DB = os.getenv("ATHLETE_DB", "athlete.db")

def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    return db

with connect() as db:
    db.executescript("""
    CREATE TABLE IF NOT EXISTS athletes(name TEXT PRIMARY KEY, salt BLOB, digest BLOB);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, name TEXT, expires INTEGER);
    CREATE TABLE IF NOT EXISTS results(id INTEGER PRIMARY KEY, name TEXT, kind TEXT, value REAL, recorded INTEGER);
    CREATE INDEX IF NOT EXISTS history ON results(name,id);
    """)

class Account(BaseModel):
    name: str = Field(pattern=r"^[a-zA-Z0-9_]{3,30}$")
    password: str = Field(min_length=10, max_length=128)

def digest(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=32768, r=8, p=1, maxmem=67108864)

def key(token):
    return hashlib.sha256(token.encode()).hexdigest()

@app.post("/register")
def register(user: Account):
    salt = secrets.token_bytes(16)
    try:
        with connect() as db:
            db.execute("INSERT INTO athletes VALUES(?,?,?)", (user.name,salt,digest(user.password,salt)))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Username taken")
    return {"name":user.name}

@app.post("/login")
def login(user: Account):
    with connect() as db:
        row = db.execute("SELECT * FROM athletes WHERE name=?", (user.name,)).fetchone()
        if not row or not secrets.compare_digest(row["digest"],digest(user.password,row["salt"])):
            raise HTTPException(401,"Check username or password")
        token = secrets.token_urlsafe(32)
        db.execute("DELETE FROM sessions WHERE expires<=?",(time.time(),))
        db.execute("INSERT INTO sessions VALUES(?,?,?)",(key(token),user.name,int(time.time())+86400))
    return {"token":token,"name":user.name}

def owner(db, auth):
    row = db.execute("SELECT name FROM sessions WHERE token=? AND expires>?",(key(auth.removeprefix("Bearer ")),time.time())).fetchone()
    if not auth.startswith("Bearer ") or not row:
        raise HTTPException(401,"Sign in again")
    return row["name"]

@app.post("/logout")
def logout(authorization: str = Header("")):
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE token=?",(key(authorization.removeprefix("Bearer ")),))
    return {}

class Result(BaseModel):
    kind: Literal["jump","situps","pushups","shuttle","run"]
    value: float = Field(gt=0, le=100000, allow_inf_nan=False)

@app.post("/results")
def save(result: Result, authorization: str = Header("")):
    if result.kind in ("situps","pushups") and not result.value.is_integer():
        raise HTTPException(422,"Whole reps required")
    with connect() as db:
        name = owner(db,authorization)
        db.execute("INSERT INTO results(name,kind,value,recorded) VALUES(?,?,?,?)",
                   (name,result.kind,result.value,int(time.time())))
    return {"saved":True}

@app.get("/results")
def history(authorization: str = Header("")):
    with connect() as db:
        return [dict(r) for r in db.execute("SELECT id,kind,value,recorded FROM results WHERE name=? ORDER BY id DESC LIMIT 200",(owner(db,authorization),))]
