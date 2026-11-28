import UTIF from "utif";

/**
 * Decode a .tif / .tiff File or ArrayBuffer into a renderable PNG Data URL
 */
export async function decodeTiffToDataUrl(fileOrBuffer) {
  try {
    let buffer;
    if (fileOrBuffer instanceof Blob || fileOrBuffer instanceof File) {
      buffer = await fileOrBuffer.arrayBuffer();
    } else {
      buffer = fileOrBuffer;
    }

    const ifds = UTIF.decode(buffer);
    if (!ifds || ifds.length === 0) {
      throw new Error("No TIFF image header found");
    }

    UTIF.decodeImage(buffer, ifds[0]);
    const rgba = UTIF.toRGBA8(ifds[0]);
    const width = ifds[0].width;
    const height = ifds[0].height;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const imgData = ctx.createImageData(width, height);
    imgData.data.set(rgba);
    ctx.putImageData(imgData, 0, 0);

    return {
      dataUrl: canvas.toDataURL("image/png"),
      width,
      height,
      success: true,
    };
  } catch (err) {
    console.error("TIFF decoding error:", err);
    return {
      dataUrl: null,
      error: err.message,
      success: false,
    };
  }
}
