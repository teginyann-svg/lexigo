import { Flex, Progress, Typography } from "antd";

/**
 * Bandeau d'avancement utilisé entre deux sets (« 10 mots de plus ? ») et en bas du recap.
 * Affiche : set en cours / total + barre de progression dans la liste.
 */
export type SwipeHudProps = {
  setIndex: number;
  setCount: number;
  /** Mots vus dans la liste (persistés + avancement live du set en cours). */
  progressWords: number;
  playableCount: number;
  /** Sets déjà terminés dans la session (évite d’afficher le set suivant sur l’écran de fin de set). */
  completedSetCount?: number;
};

function swipeHudModel({ setIndex, setCount, progressWords, playableCount, completedSetCount }: SwipeHudProps) {
  const pct = playableCount > 0 ? Math.min(100, Math.round((progressWords / playableCount) * 100)) : 0;
  const setDisplay =
    completedSetCount !== undefined
      ? Math.min(Math.max(1, completedSetCount), setCount || 1)
      : setCount > 0
        ? Math.min(setIndex + 1, setCount)
        : 0;
  return { pct, setDisplay };
}

export function SwipeHudStatsRow(props: SwipeHudProps) {
  const { setCount, progressWords, playableCount } = props;
  const { setDisplay } = swipeHudModel(props);
  return (
    <Flex wrap="wrap" gap={12} align="center" justify="space-between">
      <Typography.Text className="lexigo-play-swipe-hud-stat">
        Set {setDisplay}/{setCount || 1}
      </Typography.Text>
      <Typography.Text className="lexigo-play-swipe-hud-stat" type="secondary">
        {progressWords}/{playableCount} mots
      </Typography.Text>
    </Flex>
  );
}

export function SwipeHud(props: SwipeHudProps) {
  const { playableCount } = props;
  const { pct } = swipeHudModel(props);

  return (
    <div className="lexigo-play-swipe-hud">
      <SwipeHudStatsRow {...props} />
      <Progress percent={pct} showInfo={false} size="small" strokeColor="#1668DC" />
    </div>
  );
}
