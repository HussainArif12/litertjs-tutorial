import { loadAndCompile, loadLiteRt, type CompiledModel } from "@litertjs/core";
import { useEffect, useState } from "react";

const useModel = () => {
  const [model, setModel] = useState<CompiledModel | null>(null);

  useEffect(() => {
    let localModel: CompiledModel | null = null;
    const initLiteRt = async () => {
      await loadLiteRt(`node_modules/@litertjs/core/wasm/`);

      localModel = await loadAndCompile("/yolo.tflite", {
        accelerator: "wasm",
      });
      setModel(localModel);
    };
    initLiteRt();

    return () => {
      if (localModel) {
        localModel.delete();
      }
    };
  }, []);

  return model;
};

export default useModel;
