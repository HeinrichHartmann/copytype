import { useCommands } from "@keybr/commands";
import { type KeyId } from "@keybr/keyboard";
import {
  BooksLesson,
  GuidedLesson,
  lessonProps,
  type ReadingPosition,
} from "@keybr/lesson";
import { LessonReview, names } from "@keybr/lesson-ui";
import { ScreenFrame } from "@keybr/pages-shared";
import { Preferences } from "@keybr/settings";
import { type LineList, type TextDisplaySettings } from "@keybr/textinput";
import {
  type IInputEvent,
  type IKeyboardEvent,
  ModifierState,
} from "@keybr/textinput-events";
import { type Focusable } from "@keybr/widget";
import {
  createRef,
  PureComponent,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { Controls } from "./Controls.tsx";
import { FocusBand } from "./FocusBand.tsx";
import { type PracticeFrame, PracticeFrameContext } from "./frame.ts";
import { Indicators } from "./Indicators.tsx";
import * as visibilityStyles from "./keyboard-visibility.module.less";
import {
  hasKeyboard,
  hasStatistics,
  HideKeyboardButton,
  practiceView,
  propView,
  View,
} from "./keyboard-visibility.tsx";
import { DeferredKeyboardPresenter } from "./KeyboardPresenter.tsx";
import { PracticePassage } from "./PracticePassage.tsx";
import { type LessonState } from "./state/index.ts";
import * as studio from "./Studio.module.less";

type Props = {
  readonly display: TextDisplaySettings;
  readonly state: LessonState;
  readonly lines: LineList;
  readonly depressedKeys: readonly KeyId[];
  readonly onResetLesson: () => void;
  readonly onSkipLesson: () => void;
  readonly onPreviousLesson: (() => void) | null;
  readonly onLeaveInput: () => void;
  readonly onKeyDown: (ev: IKeyboardEvent) => void;
  readonly onKeyUp: (ev: IKeyboardEvent) => void;
  readonly onInput: (ev: IInputEvent) => void;
};

type State = {
  readonly finished: {
    lines: LineList;
    lesson: LessonState["lesson"];
    passage: BooksLesson["currentPassage"];
  } | null;
  readonly focusBand: boolean;
  readonly view: View;
  readonly focus: boolean;
};

export class Presenter extends PureComponent<Props, State> {
  // Fork: a host can force a view (Home's greeting), see frame.ts.
  static override contextType = PracticeFrameContext;
  declare context: PracticeFrame;
  readonly focusRef = createRef<Focusable>();

  override state: State = {
    finished: null,
    focusBand: false,
    view: Preferences.get(propView),
    focus: false,
  };

  override render() {
    const {
      props: { state, lines, depressedKeys },
      state: { focus, focusBand },
      handleResetLesson,
      handleSkipLesson,
      handleKeyDown,
      handleKeyUp,
      handleInput,
      handleFocus,
      handleBlur,
      handleChangeView,
      handleHideKeyboard,
    } = this;
    const view = focusBand ? View.Bare : (this.context.view ?? this.state.view);
    const finished =
      this.state.finished?.lesson === state.lesson ? this.state.finished : null;
    const passage = finished
      ? finished.passage
      : state.lesson instanceof BooksLesson
        ? state.lesson.currentPassage
        : null;
    // One layout for every view: a view only adds or removes the keyboard
    // and the indicators, so the text input is never remounted.
    return (
      <PracticeLayout
        state={state}
        position={passage?.position}
        previous={this.props.onPreviousLesson && this.handlePreviousLesson}
        next={handleSkipLesson}
        restart={handleResetLesson}
        view={view}
        focus={focus}
        depressedKeys={depressedKeys}
        toggledKeys={ModifierState.modifiers}
        onHideKeyboard={handleHideKeyboard}
        controls={
          <Controls
            view={view}
            focusBand={focusBand}
            onToggleFocusBand={() =>
              this.setState(
                ({ focusBand }) => ({ focusBand: !focusBand, finished: null }),
                () => this.focusRef.current?.focus(),
              )
            }
            onChangeView={handleChangeView}
            onResumeTyping={() => this.focusRef.current?.focus()}
            onPreviousLesson={
              this.props.onPreviousLesson && this.handlePreviousLesson
            }
          />
        }
        textInput={
          <PracticePassage
            id={names.textInput}
            bookPosition={passage?.position}
            onPreviousPassage={
              this.props.onPreviousLesson && this.handlePreviousLesson
            }
            onNextPassage={handleSkipLesson}
            retry={state.textInput.retry}
            size={
              state.lesson instanceof GuidedLesson
                ? "X1"
                : state.lesson instanceof BooksLesson
                  ? "X0"
                  : undefined
            }
            finished={finished != null}
            band={
              focusBand &&
              !state.textInput.completed &&
              (finished ? (
                <ContinueStrip onContinue={this.handleContinue} />
              ) : (
                <FocusBand
                  font={this.props.display.font}
                  {...state.textInput.focusPrompt}
                  direction={this.props.display.language.direction}
                />
              ))
            }
            keyboardVisible={hasKeyboard(view)}
            poem={
              state.lesson instanceof BooksLesson && passage
                ? {
                    stanzas: this.context.renderPassage
                      ? [passage.text]
                      : state.lesson.paragraphs,
                    current: passage.text,
                    wrap: !state.lesson.book.preserveLines,
                  }
                : state.readingParagraph != null
                  ? { current: state.readingParagraph, wrap: true, stanzas: [] }
                  : undefined
            }
            focusRef={this.focusRef}
            settings={this.props.display}
            lines={finished?.lines ?? lines}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onInput={handleInput}
          />
        }
      />
    );
  }

  handleResetLesson = () => {
    this.setState({ finished: null });
    this.props.onResetLesson();
    this.focusRef.current?.focus();
  };

  handleSkipLesson = () => {
    if (this.state.finished?.lesson === this.props.state.lesson) {
      this.handleContinue();
      return;
    }
    this.props.onSkipLesson();
    this.focusRef.current?.focus();
  };

  handlePreviousLesson = () => {
    this.setState({ finished: null });
    this.props.onPreviousLesson?.();
    this.focusRef.current?.focus();
  };

  handleKeyDown = (ev: IKeyboardEvent) => {
    if (this.state.focus) {
      this.props.onKeyDown(ev);
    }
  };

  handleKeyUp = (ev: IKeyboardEvent) => {
    if (this.state.focus) {
      this.props.onKeyUp(ev);
    }
  };

  handleInput = (ev: IInputEvent) => {
    if (this.state.focus) {
      if (this.state.finished?.lesson === this.props.state.lesson) {
        if (ev.inputType === "appendLineBreak") this.handleContinue();
        return;
      }
      const { state } = this.props;
      this.props.onInput(ev);
      if (this.state.focusBand && state.textInput.completed) {
        const passage =
          state.lesson instanceof BooksLesson
            ? state.lesson.currentPassage
            : null;
        this.setState({
          finished: { lines: state.lines, lesson: state.lesson, passage },
        });
      }
    }
  };

  handleContinue = () => {
    this.setState({ finished: null }, () => this.focusRef.current?.focus());
  };

  handleFocus = () => {
    this.setState({ focus: true });
  };

  handleBlur = () => {
    this.setState({ focus: false });
    this.props.onLeaveInput();
  };

  handleChangeView = (view: View) => {
    Preferences.set(propView, view);
    this.setState({ view, focusBand: false, finished: null }, () => {
      this.focusRef.current?.focus();
    });
  };

  handleHideKeyboard = () => {
    this.handleChangeView(practiceView(false, hasStatistics(this.state.view)));
  };
}

function PassageCaption({
  chapter,
  chapters,
  chapterTitle,
  unit,
  number,
  total,
}: ReadingPosition) {
  const { locale } = useIntl();
  if (locale === "la") {
    const labels = {
      paragraph: "Paragraphus",
      stanza: "Stropha",
      verse: "Versus",
    };
    return `${chapterTitle ? chapterTitle + " · " : ""}Caput ${chapter} / ${chapters} - ${labels[unit]} ${number} / ${total}`;
  }
  const de = locale.startsWith("de");
  const labels = {
    paragraph: de ? "Absatz" : "Paragraph",
    stanza: de ? "Strophe" : "Stanza",
    verse: String(number).includes("-")
      ? de
        ? "Verse"
        : "Verses"
      : de
        ? "Vers"
        : "Verse",
  };
  return `${chapterTitle ? chapterTitle + " · " : ""}${de ? "Kapitel" : "Chapter"} ${chapter} / ${chapters} - ${labels[unit]} ${number} / ${total}`;
}

function ContinueStrip({ onContinue }: { onContinue: () => void }) {
  const { locale } = useIntl();
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className={studio.finished}>
      <button
        ref={button}
        type="button"
        onClick={onContinue}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) onContinue();
          }
        }}
      >
        {locale === "la"
          ? "Perge"
          : locale.startsWith("de")
            ? "Weiter"
            : "Continue"}{" "}
        ↵
      </button>
    </div>
  );
}

function PracticeLayout({
  state,
  position,
  previous,
  next,
  restart,
  view,
  focus,
  depressedKeys,
  toggledKeys,
  onHideKeyboard,
  controls,
  textInput,
}: {
  readonly state: LessonState;
  readonly position?: ReadingPosition;
  readonly previous: (() => void) | null;
  readonly next: () => void;
  readonly restart: () => void;
  readonly view: View;
  readonly focus: boolean;
  readonly depressedKeys: readonly string[];
  readonly toggledKeys: readonly string[];
  readonly onHideKeyboard: () => void;
  readonly controls: ReactNode;
  readonly textInput: ReactNode;
}) {
  const frame = useContext(PracticeFrameContext);
  const readingPosition = position ?? frame.readingPosition;
  const de = useIntl().locale.startsWith("de");
  useCommands([
    {
      name: "restart-lesson",
      leader: "lr",
      description: de
        ? "Aktuelle Lektion neu starten"
        : "Restart the current lesson",
      keys: ["Ctrl+R"],
      run: restart,
    },
    {
      name: "previous-passage",
      leader: "np",
      description: de ? "Vorheriger Abschnitt" : "Go to the previous passage",
      keys: ["Ctrl+Comma"],
      enabled: previous != null,
      run: () => previous?.(),
    },
    {
      name: "next-passage",
      leader: "nn",
      description: de ? "Nächster Abschnitt" : "Skip to the next passage",
      keys: ["Ctrl+Period"],
      run: next,
    },
  ]);
  if (frame.renderPassage && readingPosition) {
    return frame.renderPassage({
      position: readingPosition,
      passageProgress:
        state.textInput.pos / Math.max(1, state.textInput.length),
      isLast:
        state.lesson instanceof BooksLesson &&
        state.lesson.currentPassage?.isLast === true,
      input: textInput,
      actions: frame.passageAction?.(readingPosition),
      previous,
      next,
      restart,
      paragraphs:
        state.lesson instanceof BooksLesson
          ? state.lesson.paragraphs
          : undefined,
    });
  }
  return (
    <ScreenFrame
      className={hasKeyboard(view) ? studio.keyboardFrame : undefined}
      title={
        <>
          {frame.title ?? (
            <FormattedMessage id="t_Practice" defaultMessage="Practice" />
          )}
          {readingPosition && (
            <span className={studio.reference}>
              {" "}
              / <PassageCaption {...readingPosition} />
            </span>
          )}
        </>
      }
      context={frame.context}
      titleActions={
        readingPosition && frame.passageAction ? (
          <>
            {frame.titleActions}
            {frame.passageAction(readingPosition)}
          </>
        ) : (
          frame.titleActions
        )
      }
      toolbar={controls}
      includesAppearanceTool={true}
      bottomBar={
        <>
          {frame.status}
          {hasStatistics(view) && (
            <div className={studio.metrics}>
              <Indicators state={state} />
            </div>
          )}
          {/* Reserves the line, so the text does not move when it appears. */}
          <div className={studio.review}>
            <LessonReview
              layout={state.lesson.keyboard.layout.id}
              mode={state.settings.get(lessonProps.type).id}
              persistent={hasStatistics(view)}
            />
          </div>
        </>
      }
    >
      <div className={studio.stage}>
        {textInput}
        {hasKeyboard(view) && (
          <div
            id={names.keyboard}
            className={`${studio.keyboard} ${visibilityStyles.keyboardContainer}`}
          >
            <HideKeyboardButton onClick={onHideKeyboard} />
            <DeferredKeyboardPresenter
              focus={focus}
              depressedKeys={depressedKeys}
              toggledKeys={toggledKeys}
              suffix={state.suffix}
              lastLesson={state.lastLesson}
            />
          </div>
        )}
      </div>
    </ScreenFrame>
  );
}
