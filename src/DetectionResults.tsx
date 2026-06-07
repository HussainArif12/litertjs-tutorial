type Detection = {
  x1: number;
  y1: number;
  height: number;
  width: number;
  confidence: number;
  classId: number;
};

interface DetectionResultsProps {
  imageSrc: string | null;
  detections: Detection[];
  imageRef: React.RefObject<HTMLImageElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}
const DetectionResults: React.FC<DetectionResultsProps> = ({
  imageSrc,
  detections,
  imageRef,
  canvasRef,
}) => {
  const CLASS_NAMES = [
    "1 cent",
    "2 cents",
    "5 cents",
    "10 cents",
    "20 cents",
    "50 cents",
    "1 euro",
    "2 euros",
  ];

  return (
    <>
      <div style={{ position: "relative", display: "inline-block" }}>
        {imageSrc && (
          <img
            src={imageSrc}
            ref={imageRef}
            style={{
              width: "300px",
              height: "auto",
              display: "block",
            }}
          />
        )}
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            pointerEvents: "none",
          }}
        />
        {detections.length > 0 && (
          <div>
            <h2> Detections </h2>
            <ul>
              {detections.map((detection, index) => (
                <li key={index}>
                  Label: {CLASS_NAMES[detection.classId]}, Confidence:{" "}
                  {detection.confidence.toFixed(2)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
};

export default DetectionResults;
export type { Detection };
