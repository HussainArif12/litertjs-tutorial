import { useEffect, useRef, useState } from "react";
import "./App.css";
import { Tensor } from "@litertjs/core";
import * as tf from "@tensorflow/tfjs";
import ImagePicker from "./ImagePicker";
import DetectionResults, { type Detection } from "./DetectionResults";
import useModel from "./useModel";

function App() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const model = useModel();

  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const MAX_DETECTIONS = 300;
  const ATTRIBUTES_PER_DETECTION = 6;

  const performInference = async () => {
    if (!imageRef.current) return;

    let tfTensor: tf.Tensor3D = tf.browser.fromPixels(imageRef.current);
    tfTensor = tf.image.resizeBilinear(tfTensor, [640, 640]).div(255);
    const transformedTensor = tfTensor.expandDims(0).dataSync();
    const inputArray = new Float32Array(transformedTensor);
    const inputTensor = new Tensor(inputArray, [1, 640, 640, 3]);
    const results = await model?.run(inputTensor);
    if (results) {
      const output = await results[0].data();

      const detections = [];
      for (let i = 0; i < MAX_DETECTIONS; i++) {
        const offset = i * ATTRIBUTES_PER_DETECTION;
        const x1 = output[offset + 0];
        const y1 = output[offset + 1];
        const x2 = output[offset + 2];
        const y2 = output[offset + 3];
        const confidence = output[offset + 4];
        const classId = output[offset + 5];
        if (confidence > 0.5) {
          const height = y2 - y1;
          const width = x2 - x1;
          detections.push({
            classId,
            confidence,
            x1,
            y1,
            width,
            height,
          });
        }
      }
      setDetections(detections);
    }
  };
  useEffect(() => {
    if (detections.length === 0) return;
    const canvas = canvasRef.current;
    const image = imageRef.current;

    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = image.clientWidth;
    canvas.height = image.clientHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2;

    detections.forEach((detection) => {
      const { x1, y1, width, height } = detection;
      ctx.strokeStyle = "red";
      ctx.strokeRect(
        x1 * image.width,
        y1 * image.height,
        width * image.width,
        height * image.height,
      );
    });
  }, [detections]);

  return (
    <>
      <h1> Model details </h1>

      {model ? (
        <div>
          <h2> Input details </h2>
          <p> {JSON.stringify(model.getInputDetails()[0].shape, null, 2)} </p>
          <h2> Output details </h2>
          <p> {JSON.stringify(model.getOutputDetails()[0].shape, null, 2)} </p>
        </div>
      ) : (
        <div> Loading model...</div>
      )}
      <ImagePicker onImageSelected={(src) => setImageSrc(src)} />

      <DetectionResults
        detections={detections}
        imageSrc={imageSrc}
        imageRef={imageRef}
        canvasRef={canvasRef}
      />
      <button onClick={() => performInference()}> Run Inference</button>
    </>
  );
}

export default App;
