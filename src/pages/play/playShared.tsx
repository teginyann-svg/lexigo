import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { Link } from "react-router-dom";
import {
  PLAY_GAME_SUMMARY_CONSEIL_NO_MISTAKES,
  PLAY_GAME_SUMMARY_HEADING_CONSEIL,
  PLAY_STAT_TITLE_COINS,
  PLAY_STAT_TITLE_SCORE_OVER_TOTAL,
  PLAY_STAT_TITLE_STREAK,
  POINTS_PER_CORRECT,
  POINTS_PER_WRONG,
  playGameSummaryConseilMistakesLine,
  playSuccessRingColor,
} from "../../play/playGameSummaryContract";
import {
  summaryIllustrationPlayFileForSessionRate,
  summaryPraiseTextFromSession,
} from "../../play/summarySessionTiers";
import { bundledPublicUrl } from "../../bundledPublicUrl";
import { adminListEditPath, isAdminAreaAvailable } from "../../routes/appPaths";
import { PlayPerfectCelebrationOverlay } from "./PlayPerfectCelebrationOverlay";
import { PLAY_CARD_MODE_CLASS } from "./playModes";
import { Button, Card, Progress, Space, Statistic, Typography } from "antd";
import {
  CloseCircleOutlined,
  LeftOutlined,
  LogoutOutlined,
  ReloadOutlined,
  RightOutlined,
  UndoOutlined,
} from "@ant-design/icons";

export function playPublicAsset(relativePath: string): string {
  const p = relativePath.replace(/^\//, "");
  return bundledPublicUrl(p);
}

export function PlayPageShell(props: { children: ReactNode }) {
  return (
    <div className="lexigo-play-page-shell">
      <div className="lexigo-play-page-shell-stack">{props.children}</div>
    </div>
  );
}

/** Figma WordChest “Coins in chest” (129:477) */
export const PLAY_COIN_IMG = playPublicAsset("assets/play/wordchest-coin.png");
/** Figma WordChest série (129:483) */
export const PLAY_SERIE_ICON = playPublicAsset("assets/play/wordchest-serie-icon.png");
/** Figma WordChest “Star” (130:371) */
export const PLAY_SCORE_STAR_ICON = playPublicAsset("assets/play/wordchest-score-star.png");

export const playStatPrefixImgStyle: CSSProperties = {
  width: 40,
  height: 40,
  objectFit: "contain",
  display: "block",
  flexShrink: 0,
};

export const PLAY_SUMMARY_FONT = "'Fredoka', system-ui, sans-serif";
export const PLAY_PERFECT_RUN_FONT = "'IM Fell English', 'Times New Roman', serif";

export { POINTS_PER_CORRECT, POINTS_PER_WRONG, PLAY_STAT_TITLE_SCORE_OVER_TOTAL, playSuccessRingColor };

export function formatChestPointsLabel(points: number): string {
  if (points < 0) return String(points);
  if (points === 0) return "0";
  return `+${points}`;
}

/** Illustration du bloc résumé (même % que le donut : maîtrise cumulée / liste). Paliers : `summarySessionTiers`. */
export function playSummaryIllustrationSrc(summaryRatePercent: number): string | null {
  const file = summaryIllustrationPlayFileForSessionRate(summaryRatePercent);
  if (!file) return null;
  return playPublicAsset(file);
}

type SummaryPraise = { text: string };

/** Messages synthèse (Flashcards + Défi) : `positiveCount` / `totalQuestions` → même table que l’export HTML. */
export function summaryPraiseFromRate(positiveCount: number, totalQuestions: number): SummaryPraise | null {
  const text = summaryPraiseTextFromSession(positiveCount, totalQuestions);
  return text ? { text } : null;
}

export function CoinsInChestBadge(props: { points: number }) {
  const w = 85;
  const h = 36;
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        flexShrink: 0,
      }}
      aria-hidden
    >
      <div
        style={{
          position: "absolute",
          top: "16.67%",
          right: "4.71%",
          bottom: "8.33%",
          left: 0,
          background: "#fff",
          borderRadius: 40,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: "57.65%",
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <img
          src={PLAY_COIN_IMG}
          alt=""
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            maxWidth: "none",
            display: "block",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 6,
          top: "calc(50% + 1.5px)",
          transform: "translateY(-50%)",
          right: "38%",
          height: 15,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          zIndex: 1,
          fontFamily: "'Fredoka', system-ui, sans-serif",
          fontWeight: 400,
          fontSize: 13,
          lineHeight: 1,
          color: props.points < 0 ? "#E2445C" : "#000",
          whiteSpace: "nowrap",
          minWidth: 0,
        }}
      >
        {formatChestPointsLabel(props.points)}
      </div>
    </div>
  );
}

/** Sous-titre affiché dans le bandeau après le titre principal, en phase résumé. */
export const PLAY_CARD_SUMMARY_SUBTITLE = "Voici tes résultats";

export function PlayCardHeaderTitle(props: {
  children: string;
  listTitle?: string | null;
  points: number;
  showChestBadge?: boolean;
  /** Texte après le titre principal (ex. résumé de partie). */
  afterTitle?: string | null;
}) {
  const showChest = props.showChestBadge !== false;
  const listName = props.listTitle?.trim() ?? "";
  const after = props.afterTitle?.trim() ?? "";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          minWidth: 0,
          flex: 1,
          lineHeight: 1.3,
          flexWrap: "wrap",
        }}
      >
        {listName ? (
          <>
            <span
              style={{
                fontSize: 16,
                fontWeight: 600,
                textAlign: "left",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                minWidth: 0,
                flex: "0 1 auto",
                maxWidth: "55%",
              }}
              title={listName}
            >
              {listName}
            </span>
            <span style={{ color: "rgba(255, 255, 255, 0.45)", flexShrink: 0 }} aria-hidden>
              ·
            </span>
          </>
        ) : null}
        <span
          style={{
            fontSize: 16,
            fontWeight: 600,
            textAlign: "left",
            flexShrink: 0,
          }}
        >
          {props.children}
        </span>
        {after ? (
          <>
            <span style={{ color: "rgba(255, 255, 255, 0.45)", flexShrink: 0 }} aria-hidden>
              ·
            </span>
            <span
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "rgba(255, 255, 255, 0.9)",
                textAlign: "left",
                flexShrink: 0,
              }}
            >
              {after}
            </span>
          </>
        ) : null}
      </div>
      {showChest ? <CoinsInChestBadge points={props.points} /> : null}
    </div>
  );
}

/** Coque carte mode Défi : dégradé violet / bleu. */
export const playCardSurfaceDefi: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  borderRadius: 20,
  border: "none",
  boxShadow: "-2px 4px 4px rgba(0, 0, 0, 0.25)",
  background:
    "linear-gradient(180deg, rgba(34, 26, 75, 0.64) 0%, rgba(34, 26, 75, 0.64) 56.25%, rgba(104, 178, 233, 0.64) 100%)",
  backdropFilter: "blur(18px) saturate(165%)",
  WebkitBackdropFilter: "blur(18px) saturate(165%)",
  overflow: "hidden",
};

/** Barre d’icônes Figma WordChest : WF Base/800 #2D3648 */
export function PlayWordChestIconNav(props: {
  onPrev: () => void;
  prevDisabled?: boolean;
  onRedo: () => void;
  redoDisabled?: boolean;
  /** Si false, le bouton central (refaire / effacer) n’est pas rendu. */
  showRedo?: boolean;
  onForward: () => void;
  forwardDisabled?: boolean;
  prevAriaLabel?: string;
  redoAriaLabel?: string;
  forwardAriaLabel?: string;
}) {
  const showRedo = props.showRedo !== false;
  return (
    <div className="lexigo-play-wc-nav" role="toolbar" aria-label="Navigation">
      <Button
        type="default"
        className="lexigo-play-wc-nav-btn"
        icon={<LeftOutlined />}
        onClick={props.onPrev}
        disabled={props.prevDisabled}
        aria-label={props.prevAriaLabel ?? "Question précédente"}
      />
      {showRedo ? (
        <Button
          type="default"
          className="lexigo-play-wc-nav-btn"
          icon={<UndoOutlined />}
          onClick={props.onRedo}
          disabled={props.redoDisabled}
          aria-label={props.redoAriaLabel ?? "Réinitialiser la carte"}
        />
      ) : null}
      <Button
        type="default"
        className="lexigo-play-wc-nav-btn"
        icon={<RightOutlined />}
        onClick={props.onForward}
        disabled={props.forwardDisabled}
        aria-label={props.forwardAriaLabel ?? "Continuer"}
      />
    </div>
  );
}

/** Largeur max du paquet en mode Défi (carte interne + marges) — voir CSS `--lexigo-play-w-defi`. */
export const PLAY_DECK_MAX_WIDTH_DEFI_PLAYING = 568;

export type PlayDeckWrapPhase = "playing" | "summary" | "load";

/** Classes de largeur jeu (mobile / desktop via `--lexigo-play-w-*` sur `.lexigo-play-page-shell`). */
export function playDeckWrapClassName(phase: PlayDeckWrapPhase): string {
  return `lexigo-play-deck-wrap lexigo-play-deck-wrap--defi lexigo-play-deck-wrap--${phase}`;
}

/** Conteneur deck : largeur max en CSS (`.lexigo-play-deck-wrap`). */
export function playDeckWrapStyle(): CSSProperties {
  return {
    width: "100%",
    margin: "0 auto",
  };
}

export function playCardPhaseClassName(phase: "playing" | "summary" | "load"): string {
  return phase === "summary" ? "lexigo-play-card--summary" : "lexigo-play-card--playing";
}

/** Carte interne Défi : bandeau bleu (`PlayCardHeaderTitle`) + corps ; shell = `playCardSurfaceDefi`. */
export const playInnerCardClassName = "lexigo-card lexigo-play-inner-card";

/** Colonne shell : carte blanche + contrôles (saisie, nav) sur le dégradé en dessous. */
export const playShellStackClassName = "lexigo-play-shell-stack";

/** Coque externe mode Défi sans `<Card>` Ant (évite le wrapper `ant-card-body`). */
export const playDefiOuterShellClassName = "lexigo-play-defi-outer-shell";

/** Contenu Défi sans bandeau sous la carte (ex. écran titre) : pas de `lexigo-play-shell-stack`. */
export const playDefiOuterDirectClassName = "lexigo-play-defi-outer-direct";

/** Corps carte interne Défi : écran titre (flex + verre sur `ant-card-body`, sans `lexigo-play-title-screen`). */
export const playDefiInnerCardBodyTitleScreenClassName = "lexigo-play-inner-card-body--defi-title-screen";

/** En phase « playing », la carte interne ne prend que la hauteur du contenu ; la suite est sous la carte. */
export const playInnerCardCompactClassName = "lexigo-play-inner-card--compact";

export const playShellControlsClassName = "lexigo-play-shell-controls";

const playCardChromeStyles = {
  header: {
    borderRadius: "20px 20px 0 0",
  },
  body: {
    background: "transparent",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
  },
} satisfies Record<string, CSSProperties>;

/** Classes de phase : ajouter `lexigo-play-card--playing` ou `lexigo-play-card--summary` sur la Card. */
export const playCardChromeDefi = {
  className: `lexigo-card lexigo-play-card ${PLAY_CARD_MODE_CLASS.defiOuter}`,
  bordered: false as const,
  style: playCardSurfaceDefi,
  styles: playCardChromeStyles,
};

export function PlayVocabLoadState(props: {
  listId: string;
  loadError: string | null;
  onRetry: () => void;
}) {
  const { listId, loadError, onRetry } = props;
  if (!loadError) {
    return <Typography.Text type="secondary">Chargement…</Typography.Text>;
  }
  const notPublished = Boolean(loadError.includes("403") || loadError.includes("NOT_PUBLISHED"));
  return (
    <Space direction="vertical" size={10} style={{ display: "flex" }}>
      <Typography.Text type="danger">
        {notPublished ? "Publie la liste avant de jouer." : "Impossible de charger la liste."}
      </Typography.Text>
      <Typography.Text type="secondary">
        {notPublished
          ? "Active le switch “Publié” dans l’édition, puis reviens ici."
          : loadError}
      </Typography.Text>
      <Space>
        <PlayPrimaryButton autoFocus onClick={onRetry}>
          Réessayer
        </PlayPrimaryButton>
        {isAdminAreaAvailable() ? (
          <Link to={adminListEditPath(listId)}>Retour à l’édition</Link>
        ) : null}
      </Space>
      {!notPublished ? (
        <Typography.Text type="secondary">
          Astuce: la liste doit être <strong>Publiée</strong> pour être jouée.
        </Typography.Text>
      ) : null}
    </Space>
  );
}

export function PlayMissingListIdCard() {
  return (
    <Typography.Text type="danger">Id de liste manquant.</Typography.Text>
  );
}

/**
 * Entrée = action primaire : vrai si le focus n’est pas dans la barre d’app ni dans un champ.
 * Inclut le focus sur `main` / wrappers au-dessus de `.lexigo-play-page-shell`.
 */
export function shouldPlayKeyboardCommit(): boolean {
  const ae = document.activeElement;
  if (ae == null || ae.tagName === "BODY" || ae.tagName === "HTML") return true;
  if (!(ae instanceof HTMLElement)) return false;
  if (ae.closest(".lexigo-app-header, .lexigo-app-footer")) return false;
  const tag = ae.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (ae.isContentEditable || ae.closest("[contenteditable=true]")) return false;

  const playShell = document.querySelector(".lexigo-play-page-shell");
  if (playShell instanceof HTMLElement && playShell.contains(ae)) return true;

  const mainEl = document.querySelector("main.ant-layout-content");
  if (
    mainEl instanceof HTMLElement &&
    playShell instanceof HTMLElement &&
    mainEl.contains(playShell) &&
    mainEl.contains(ae)
  ) {
    return true;
  }

  return false;
}

function isPlayFocusedInteractive(): boolean {
  const ae = document.activeElement;
  if (!(ae instanceof HTMLElement)) return false;
  const tag = ae.tagName;
  if (tag === "BUTTON" || (tag === "A" && ae.getAttribute("href"))) return true;
  if (ae.closest(".ant-popconfirm, .ant-modal-wrap, .ant-dropdown")) return true;
  return false;
}

/** Entrée déclenche l’action primaire quand aucun bouton/lien n’a le focus. */
export function useEnterPrimaryAction(enabled: boolean, onAction: () => void): void {
  const actionRef = useRef(onAction);
  actionRef.current = onAction;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.code !== "NumpadEnter") return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isPlayFocusedInteractive()) return;
      if (!shouldPlayKeyboardCommit()) return;
      e.preventDefault();
      actionRef.current();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [enabled]);
}

export function useFocusPlayPrimaryButton(
  enabled: boolean,
  buttonRef: RefObject<HTMLButtonElement | null>,
): void {
  useLayoutEffect(() => {
    if (!enabled) return;
    if (shouldPlayKeyboardCommit()) {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [enabled, buttonRef]);
}

type PlayPrimaryButtonProps = {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  size?: "large" | "middle" | "small";
  autoFocus?: boolean;
  icon?: ReactNode;
};

/** Bouton primaire play avec Entrée (focus + raccourci global). */
export function PlayPrimaryButton({
  onClick,
  children,
  disabled,
  size,
  autoFocus,
  icon,
}: PlayPrimaryButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEnterPrimaryAction(!disabled, onClick);
  useFocusPlayPrimaryButton(autoFocus === true && !disabled, ref);

  return (
    <Button
      ref={ref}
      type="primary"
      size={size}
      disabled={disabled}
      icon={icon}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

/** Écran d’accueil avant le début de la partie (mode Défi). */
export function PlayGameTitleScreen(props: {
  listTitle: string;
  /** Nombre de cartes pour la session (liste entière ou sous-ensemble « erreurs »). */
  entryCount: number;
  onStart: () => void;
  /** Affiché sous le mode si présent (ex. refaire les erreurs). */
  sessionHint?: string | null;
  /** Si vrai, mode + nombre de cartes sont affichés dans le bandeau de la carte (pas dans le corps). */
  metaInCardHeader?: boolean;
}) {
  const startButtonRef = useRef<HTMLButtonElement | null>(null);

  /** Met le focus sur « Commencer » quand le contexte clavier est celui de l’écran titre, pour qu’Entrée soit fiable. */
  useLayoutEffect(() => {
    if (props.entryCount === 0) return;
    if (shouldPlayKeyboardCommit()) {
      startButtonRef.current?.focus({ preventScroll: true });
    }
  }, [props.entryCount]);

  useEnterPrimaryAction(props.entryCount > 0, props.onStart);

  const modeLabel = "WordChest";
  const metaInHeader = props.metaInCardHeader === true;
  const titleColor = "#2d3648";
  const subColor = "#676879";
  const hint = props.sessionHint?.trim() ?? "";
  const howToParagraphStyle = {
    margin: 0,
    maxWidth: 440,
    paddingInline: 12,
    color: subColor,
    fontSize: 15,
    lineHeight: 1.55,
    textAlign: "center" as const,
  };
  const defiHowTo = metaInHeader ? (
    <Typography.Paragraph style={howToParagraphStyle}>
      Saisis la réponse dans le champ. Une bonne réponse rapporte des pièces !
    </Typography.Paragraph>
  ) : null;

  const bodyMetaItems = metaInHeader ? (
    defiHowTo || hint ? (
      <Space direction="vertical" size={8} style={{ width: "100%", alignItems: "center" }}>
        {defiHowTo}
        {hint ? (
          <Typography.Text style={{ color: subColor, fontSize: 14, textAlign: "center", display: "block" }}>
            {hint}
          </Typography.Text>
        ) : null}
      </Space>
    ) : null
  ) : (
    <Space direction="vertical" size={4} style={{ textAlign: "center" }}>
      <Typography.Text style={{ color: subColor, fontSize: 15 }}>{modeLabel}</Typography.Text>
      {hint ? (
        <Typography.Text style={{ color: subColor, fontSize: 14 }}>{hint}</Typography.Text>
      ) : null}
      <Typography.Text style={{ color: subColor, fontSize: 14 }}>
        {props.entryCount} carte{props.entryCount === 1 ? "" : "s"}
      </Typography.Text>
    </Space>
  );

  const listTitleSafe = (props.listTitle ?? "").trim();
  const titleText = metaInHeader ? "Comment jouer ?" : listTitleSafe || modeLabel;

  const titleHeading = (
    <Typography.Title
      level={2}
      style={{
        margin: 0,
        color: titleColor,
        fontFamily: PLAY_SUMMARY_FONT,
        fontSize: "clamp(22px, 5vw, 32px)",
        fontWeight: 600,
        textAlign: "center",
        lineHeight: 1.25,
      }}
    >
      {titleText}
    </Typography.Title>
  );

  const startButton = (
    <Button
      ref={startButtonRef}
      type="primary"
      size="large"
      className="lexigo-play-game-title-start-btn"
      title="Commencer (Entrée)"
      onClick={props.onStart}
      disabled={props.entryCount === 0}
    >
      Commencer
    </Button>
  );

  const titleCardIntroCta = (outerClassName: string) => (
    <div className={outerClassName}>
      <div className="lexigo-play-game-title-card-intro">
        {titleHeading}
        {bodyMetaItems}
      </div>
      <div className="lexigo-play-game-title-card-cta">{startButton}</div>
    </div>
  );

  if (metaInHeader) {
    return titleCardIntroCta("lexigo-play-defi-title-screen-inner");
  }

  const titleScreenInner = (
    <div
      className="lexigo-play-title-screen"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: "24px 16px 32px",
        width: "100%",
        boxSizing: "border-box",
        fontFamily: PLAY_SUMMARY_FONT,
      }}
    >
      {titleHeading}
      {bodyMetaItems}
      {startButton}
    </div>
  );

  return <div className="lexigo-play-title-screen-wrap">{titleScreenInner}</div>;
}

/** Boutons fin de partie : « Refaire tout » + « Sortir » (accueil). Rendu sous la carte (wrapper `lexigo-play-summary-footer-actions`). */
export function PlayGameSummaryActions(props: { onReplayAll: () => void; homePath: string }) {
  const { onReplayAll, homePath } = props;
  return (
    <div className="lexigo-play-summary-actions">
      <PlayPrimaryButton autoFocus icon={<ReloadOutlined />} onClick={onReplayAll}>
        Refaire tout
      </PlayPrimaryButton>
      <Link to={homePath}>
        <Button icon={<LogoutOutlined />}>Sortir</Button>
      </Link>
    </div>
  );
}

/** Donut + 1ʳᵉ stat + synthèse : maîtrise cumulée sur la liste (`successes / listSize`). */
function listWideSuccessPercent(successes: number, listSize: number): number {
  if (listSize <= 0) return 0;
  return Math.round((Math.min(successes, listSize) / listSize) * 100);
}

/** Résumé de partie (défi) : 4 blocs (synthèse, scores, conseil, zone visuelle réservée). Les boutons sont hors carte. */
export function PlayGameSummary(props: {
  score: number;
  totalCards: number;
  /** Taille de la liste (dénominateur donut + 1ʳᵉ stat « / total »). */
  listEntryCount?: number;
  /** Entrées au moins une fois justes sur cette visite (cumul, y compris après « Refaire les erreurs »). */
  listMasteredCount?: number;
  points: number;
  bestStreak: number;
  mistakesCount: number;
  onReplayMistakes: () => void;
}) {
  const { score, totalCards, listEntryCount, listMasteredCount, points, bestStreak, mistakesCount, onReplayMistakes } =
    props;
  const listSize =
    typeof listEntryCount === "number" && listEntryCount > 0 ? listEntryCount : Math.max(1, totalCards);
  const successes =
    typeof listMasteredCount === "number" && listMasteredCount >= 0 ? listMasteredCount : score;
  const donutSuccessRate = listWideSuccessPercent(successes, listSize);
  const summaryPraise = summaryPraiseFromRate(successes, listSize);
  const summaryIllustrationSrc = playSummaryIllustrationSrc(donutSuccessRate);
  const blocksClass = "lexigo-play-summary-blocks";
  const perfectRun = listSize > 0 && successes >= listSize;

  return (
    <>
      <PlayPerfectCelebrationOverlay active={perfectRun} />
      <div
        className="lexigo-play-game-summary"
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          width: "100%",
          minHeight: 0,
          fontFamily: PLAY_SUMMARY_FONT,
        }}
      >
      <div className={blocksClass}>
        <section className="lexigo-play-summary-block lexigo-play-summary-block--synthesis" aria-label="Synthèse">
          {summaryPraise ? (
            <div className="lexigo-play-perfect-msg" style={{ width: "100%", textAlign: "center" }}>
              <Typography.Text
                className="lexigo-play-perfect-msg-text lexigo-play-perfect-msg-text--white"
                style={{
                  fontFamily: PLAY_PERFECT_RUN_FONT,
                  fontWeight: 400,
                  fontStyle: "italic",
                }}
              >
                {summaryPraise.text}
              </Typography.Text>
            </div>
          ) : null}
          <div className="lexigo-play-rate-donut lexigo-play-rate-donut--in-block">
            <Progress
              type="circle"
              percent={donutSuccessRate}
              size={140}
              strokeWidth={12}
              strokeColor={playSuccessRingColor(donutSuccessRate)}
              trailColor="#e6e9ef"
              format={(p) => `${p ?? 0}%`}
              aria-label={`Réussite : ${donutSuccessRate} %`}
            />
          </div>
        </section>

        <section
          id="lexigo-summary-scores"
          className="lexigo-play-summary-block lexigo-play-summary-block--scores"
          aria-label="Scores chiffrés"
        >
          <div className="lexigo-play-summary-stats-grid">
            <Statistic
              title={PLAY_STAT_TITLE_SCORE_OVER_TOTAL}
              aria-label={`Score : ${successes} sur ${listSize}`}
              value={successes}
              suffix={`/ ${listSize}`}
              prefix={<img src={PLAY_SCORE_STAR_ICON} alt="" style={playStatPrefixImgStyle} aria-hidden />}
            />
            <Statistic
              title={PLAY_STAT_TITLE_COINS}
              className={points < 0 ? "lexigo-pieces-negative" : undefined}
              aria-label={`Pièces : ${points}`}
              value={points}
              prefix={<img src={PLAY_COIN_IMG} alt="" style={playStatPrefixImgStyle} aria-hidden />}
            />
            <Statistic
              title={PLAY_STAT_TITLE_STREAK}
              aria-label={`Série max : ${bestStreak}`}
              value={bestStreak}
              prefix={<img src={PLAY_SERIE_ICON} alt="" style={playStatPrefixImgStyle} aria-hidden />}
            />
          </div>
        </section>

        <section
          className="lexigo-play-summary-block lexigo-play-summary-block--detail"
          aria-labelledby="lexigo-summary-detail-heading"
        >
          <Typography.Title level={5} id="lexigo-summary-detail-heading" className="lexigo-play-summary-block-heading">
            {PLAY_GAME_SUMMARY_HEADING_CONSEIL}
          </Typography.Title>
          {mistakesCount > 0 ? (
            <Space direction="vertical" size={12} className="lexigo-play-summary-detail-mistakes-space" style={{ width: "100%" }}>
              <Typography.Text className="lexigo-play-summary-detail-text">
                {playGameSummaryConseilMistakesLine(mistakesCount)}
              </Typography.Text>
              <Button
                type="primary"
                block
                className="lexigo-play-summary-replay-mistakes"
                icon={<CloseCircleOutlined />}
                onClick={onReplayMistakes}
              >
                Refaire les erreurs ({mistakesCount})
              </Button>
            </Space>
          ) : (
            <Typography.Text className="lexigo-play-summary-detail-text">
              {PLAY_GAME_SUMMARY_CONSEIL_NO_MISTAKES}
            </Typography.Text>
          )}
        </section>

        <section
          className="lexigo-play-summary-block lexigo-play-summary-block--actions"
          aria-label={`Illustration du résultat (${donutSuccessRate} %)`}
        >
          <div className="lexigo-play-summary-actions-image-slot">
            {summaryIllustrationSrc ? (
              <img
                src={summaryIllustrationSrc}
                alt=""
                className="lexigo-play-summary-actions-image"
                decoding="async"
                draggable={false}
              />
            ) : null}
          </div>
        </section>
      </div>
      </div>
    </>
  );
}
