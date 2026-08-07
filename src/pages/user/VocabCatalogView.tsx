import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { App, Breadcrumb, Card, Empty, Flex, Modal, Spin, Typography } from "antd";
import { HomeOutlined } from "@ant-design/icons";
import type { VocabList } from "../../api/types";
import { LEXIGO_NAME } from "../../brand";
import { listLists } from "../../api/lists";
import { bundledPublicUrl } from "../../bundledPublicUrl";
import { useUserCourseSelection } from "../../userCourseSelectionContext";
import { USER_GROUPES } from "../../userCourseNav";
import { filterCatalogLists } from "./filterCatalogLists";
import { SubjectFlag } from "./SubjectFlag";
import {
  GERMAN_VOCAB_CHAPTERS,
  RECAP_TEST_CHAPTER_INDEX,
  RECAP_TEST_LIST_ID,
  type VocabCatalogChapter,
} from "./vocabCatalogChapters";
import { buildChapterListIdMap } from "./resolveChapterList";
import { isRecapTestReady } from "./recapTest";
import { ChildTrackSelector } from "../../components/ChildTrackSelector";
import { VocabGameModePicker } from "../../components/VocabGameModePicker";
import { getUserPlayTrack, setUserPlayTrack } from "../../auth/userPlayTrackStorage";
import type { PlayTrack } from "../../tracks";

function catalogCoverSrcSet(coverFile: string): { src: string; srcSet: string } {
  const base = coverFile.replace(/\.jpe?g$/i, "");
  const src = bundledPublicUrl(`assets/vocab-catalog/covers/${base}.jpg`);
  const src2x = bundledPublicUrl(`assets/vocab-catalog/covers/${base}@2x.jpg`);
  return { src, srcSet: `${src2x} 2x` };
}

function VocabCatalogCard(props: {
  chapter: VocabCatalogChapter;
  listId: string | undefined;
  subject: string;
  onOpen: (listId: string, title: string) => void;
}) {
  const { chapter, listId, subject, onOpen } = props;
  const cover = catalogCoverSrcSet(chapter.coverFile);
  const disabled = !listId;
  return (
    <Card
      className={`lexigo-vocab-catalog-card${disabled ? " lexigo-vocab-catalog-card--disabled" : ""}`}
      bordered={false}
      onClick={() => {
        if (listId) onOpen(listId, chapter.title);
      }}
      styles={{ body: { padding: 0 } }}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (!listId) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(listId, chapter.title);
        }
      }}
      aria-disabled={disabled || undefined}
    >
      <div className="lexigo-vocab-catalog-card-head">
        <Typography.Text strong className="lexigo-vocab-catalog-card-title">
          <span className="lexigo-vocab-catalog-card-index">{chapter.index}.</span>
          {chapter.title}
        </Typography.Text>
        <SubjectFlag subject={subject} className="lexigo-vocab-catalog-flag" />
      </div>
      <div className="lexigo-vocab-catalog-card-cover">
        <img src={cover.src} srcSet={cover.srcSet} alt="" loading="lazy" decoding="async" />
      </div>
    </Card>
  );
}

export function VocabCatalogView() {
  const { message } = App.useApp();
  const selection = useUserCourseSelection();
  const [lists, setLists] = useState<VocabList[]>([]);
  const [busy, setBusy] = useState(true);
  const [pickList, setPickList] = useState<{ id: string; title: string } | null>(null);

  const trackScope = useMemo(
    () =>
      selection
        ? { classeKey: selection.classe.key, subject: selection.matiere.subject }
        : null,
    [selection],
  );

  const [playTrack, setPlayTrack] = useState<PlayTrack | null>(() =>
    trackScope ? getUserPlayTrack(trackScope) : null,
  );

  useEffect(() => {
    if (!trackScope) return;
    setPlayTrack(getUserPlayTrack(trackScope));
  }, [trackScope?.classeKey, trackScope?.subject]);

  const handlePlayTrackChange = (track: PlayTrack) => {
    if (!trackScope) return;
    setUserPlayTrack(trackScope, track);
    setPlayTrack(track);
  };

  useEffect(() => {
    void (async () => {
      setBusy(true);
      try {
        setLists(await listLists());
      } catch (e) {
        message.error(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    })();
  }, [message]);

  const matchedLists = useMemo(() => {
    if (!selection) return [];
    return filterCatalogLists(lists, selection);
  }, [lists, selection]);

  const chapterListIds = useMemo(
    () => buildChapterListIdMap(GERMAN_VOCAB_CHAPTERS, matchedLists),
    [matchedLists],
  );

  const recapTestReady = useMemo(() => isRecapTestReady(matchedLists), [matchedLists]);

  const groupeLabel =
    USER_GROUPES.find((g) => g.key === selection?.groupe.key)?.label ?? selection?.groupe.label ?? "";

  if (!selection) {
    return null;
  }

  if (!playTrack) {
    return (
      <div className="lexigo-vocab-catalog">
        <div className="lexigo-vocab-catalog-inner">
          <div className="lexigo-vocab-catalog-loading" style={{ paddingTop: 48 }}>
            <ChildTrackSelector variant="screen" value={null} onChange={handlePlayTrackChange} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lexigo-vocab-catalog">
      <div
        className="lexigo-vocab-catalog-side-deco lexigo-vocab-catalog-side-deco--left"
        aria-hidden
      />
      <div
        className="lexigo-vocab-catalog-side-deco lexigo-vocab-catalog-side-deco--right"
        aria-hidden
      />
      <div className="lexigo-vocab-catalog-inner">
        <Breadcrumb
          className="lexigo-vocab-catalog-breadcrumb"
          separator={<span className="lexigo-vocab-catalog-breadcrumb-sep" aria-hidden />}
          items={[
            {
              title: (
                <Link to="/" aria-label="Accueil">
                  <HomeOutlined />
                </Link>
              ),
            },
            { title: selection.classe.label },
            { title: groupeLabel },
            { title: selection.matiere.label },
            { title: <span className="lexigo-vocab-catalog-breadcrumb-current">{LEXIGO_NAME}</span> },
          ]}
        />
        <div className="lexigo-vocab-catalog-divider" aria-hidden />

        <Flex justify="flex-end" style={{ marginBottom: 12 }}>
          <ChildTrackSelector variant="compact" value={playTrack} onChange={handlePlayTrackChange} />
        </Flex>

        {busy ? (
          <div className="lexigo-vocab-catalog-loading">
            <Spin size="large" />
          </div>
        ) : matchedLists.length === 0 ? (
          <Empty description="Aucune liste publiée pour cette sélection." />
        ) : (
          <div className="lexigo-vocab-catalog-grid">
            {GERMAN_VOCAB_CHAPTERS.map((chapter) => {
              const isRecap = chapter.index === RECAP_TEST_CHAPTER_INDEX;
              const listId = isRecap ? RECAP_TEST_LIST_ID : chapterListIds.get(chapter.index);
              const disabled = isRecap ? !recapTestReady : !listId;
              return (
                <VocabCatalogCard
                  key={chapter.index}
                  chapter={chapter}
                  listId={disabled ? undefined : listId}
                  subject={selection.matiere.subject}
                  onOpen={(id, title) => setPickList({ id, title })}
                />
              );
            })}
          </div>
        )}
      </div>

      <Modal
        title={pickList?.title ?? "Choisir un mode"}
        open={Boolean(pickList)}
        onCancel={() => setPickList(null)}
        footer={null}
        destroyOnClose
      >
        {pickList ? (
          <VocabGameModePicker
            className="lexigo-vocab-catalog-play-actions"
            listId={pickList.id}
            playTrack={playTrack}
            onNavigate={() => setPickList(null)}
          />
        ) : null}
      </Modal>
    </div>
  );
}
