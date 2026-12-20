import {
  LessonCompletedContext,
  LessonSkippedContext,
  type PracticeFrame,
  PracticeFrameContext,
  PracticePage,
} from "@keybr/page-practice";
import { ResultLoader } from "@keybr/result-loader";
import { FontPicker } from "../FontMenu.tsx";

/** The numbers of a finished lesson (a keybr `Result`); none when skipped. */
export type PracticeResult = {
  /** Milliseconds. */
  readonly time: number;
  /** Typed characters. */
  readonly length: number;
  readonly errors: number;
};

export type CustomPracticeProps = PracticeFrame & {
  /** Called whenever a lesson is finished, even a too short one to be recorded, or skipped. */
  readonly onPracticed: (result?: PracticeResult) => void;
};

export default function Page({ onPracticed, ...frame }: CustomPracticeProps) {
  return (
    <ResultLoader>
      <LessonCompletedContext.Provider value={onPracticed}>
        <LessonSkippedContext.Provider value={() => onPracticed()}>
          <PracticeFrameContext.Provider
            value={{ ...frame, fontPicker: <FontPicker /> }}
          >
            <PracticePage />
          </PracticeFrameContext.Provider>
        </LessonSkippedContext.Provider>
      </LessonCompletedContext.Provider>
    </ResultLoader>
  );
}
