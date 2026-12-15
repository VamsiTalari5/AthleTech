package expo.modules.athletechpose

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Rect
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.tensorflow.lite.DataType
import org.tensorflow.lite.Interpreter
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlin.math.max
import kotlin.math.roundToInt

private const val INPUT_SIZE = 192
private const val SAMPLE_INTERVAL_US = 125_000L
private const val MAX_VIDEO_US = 60_000_000L
private const val MODEL_ASSET = "athletech_movenet_lightning_int8.tflite"

class AthletechPoseModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AthletechPose")

    AsyncFunction("analyze") Coroutine { videoUri: String, fast: Boolean ->
      val context = requireNotNull(appContext.reactContext)
      withContext(Dispatchers.IO) {
        val video = MediaMetadataRetriever()
        try {
          video.setDataSource(context, Uri.parse(videoUri))
          val durationMs = video.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
            ?.toLongOrNull()?.takeIf { it > 0 }
            ?: error("Could not read the recorded video duration.")
          val bytes = context.assets.open(MODEL_ASSET).use { it.readBytes() }
          val model = ByteBuffer.allocateDirect(bytes.size).order(ByteOrder.nativeOrder())
          model.put(bytes).rewind()
          Interpreter(model, Interpreter.Options().setNumThreads(2)).use { interpreter ->
            extract(video, minOf(durationMs, MAX_VIDEO_US / 1000) * 1000, interpreter, fast)
          }
        } finally {
          video.release()
        }
      }
    }
  }

  private fun extract(
    video: MediaMetadataRetriever,
    durationUs: Long,
    interpreter: Interpreter, fast: Boolean
  ): List<List<Double>> {
    val input = ByteBuffer.allocateDirect(INPUT_SIZE * INPUT_SIZE * 3)
      .order(ByteOrder.nativeOrder())
    check(interpreter.getInputTensor(0).dataType() == DataType.UINT8)
    val output = Array(1) { Array(1) { Array(17) { FloatArray(3) } } }
    val pixels = IntArray(INPUT_SIZE * INPUT_SIZE)
    val bitmap = Bitmap.createBitmap(INPUT_SIZE, INPUT_SIZE, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.FILTER_BITMAP_FLAG)
    val frames = mutableListOf<List<Double>>()
    val interval = if (fast) 33_333L else SAMPLE_INTERVAL_US
    try {
      for (timeUs in 0L until durationUs step interval) {
        val frame = readFrame(video, timeUs)
        if (frame == null) {
          frames.add(listOf(timeUs / 1000000.0))
          continue
        }
        try {
          // Letterbox instead of stretching the frame, which changes joint angles.
          val scale = INPUT_SIZE.toFloat() / max(frame.width, frame.height)
          val width = (frame.width * scale).roundToInt().coerceAtLeast(1)
          val height = (frame.height * scale).roundToInt().coerceAtLeast(1)
          val left = (INPUT_SIZE - width) / 2
          val top = (INPUT_SIZE - height) / 2
          bitmap.eraseColor(android.graphics.Color.BLACK)
          canvas.drawBitmap(frame, null, Rect(left, top, left + width, top + height), paint)
        } finally {
          frame.recycle()
        }
        bitmap.getPixels(pixels, 0, INPUT_SIZE, 0, 0, INPUT_SIZE, INPUT_SIZE)
        input.clear()
        for (pixel in pixels) {
          input.put((pixel shr 16).toByte())
          input.put((pixel shr 8).toByte())
          input.put(pixel.toByte())
        }
        input.rewind()
        interpreter.run(input, output)
        frames.add(listOf(timeUs / 1000000.0) + output[0][0].flatMap { p -> p.map { it.toDouble() } })
      }
    } finally {
      bitmap.recycle()
    }
    return frames
  }

  private fun readFrame(video: MediaMetadataRetriever, timeUs: Long): Bitmap? {
    val option = MediaMetadataRetriever.OPTION_CLOSEST
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      video.getScaledFrameAtTime(timeUs, option, INPUT_SIZE, INPUT_SIZE)
    } else {
      video.getFrameAtTime(timeUs, option)
    }
  }

}
