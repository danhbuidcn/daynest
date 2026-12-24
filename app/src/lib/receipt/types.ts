// One recognised word with its box, in image pixels (same shape as the boxes `expo-mlkit-ocr` returns).
export type OcrWord = {
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

export type TotalResult =
  | { kind: "ok"; amount: number }
  | { kind: "ask"; amounts: number[] }
  | { kind: "none" };
