import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Grid, Layout, Menu, Select, Typography } from "antd";
import type { MenuProps } from "antd";
import {
  HomeOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";
import { UserCourseSelectionProvider } from "./userCourseSelectionContext";
import { AdminNavAvatar } from "./components/AdminNavAvatar";
import {
  buildSiderModuleItems,
  courseSelectionFromSearchParams,
  courseSelectionToSearchParams,
  parseCoursMenuKey,
  selectedCoursMenuKey,
  USER_CLASSES,
  USER_GROUPES,
  USER_MATIERES_BY_GROUPE,
  viewForMenuKey,
  type CourseView,
  type UserCourseSelection,
} from "./userCourseNav";
import { SkoliaLogoLink } from "./components/SkoliaLogoLink";
import { DevScreensFooterLink } from "./dev/DevScreensFooterLink";
import { SKOLIA_SITE_DOMAIN } from "./brand";
import { CHILD_SELECT_PATH } from "./routes/appPaths";

const { useBreakpoint } = Grid;

function resolveSelection(
  classeKey: string | undefined,
  groupeKey: string | undefined,
  matiereKey: string | undefined,
): UserCourseSelection | null {
  if (!classeKey || !groupeKey || !matiereKey) return null;
  const classe = USER_CLASSES.find((c) => c.key === classeKey);
  const groupe = USER_GROUPES.find((g) => g.key === groupeKey);
  const matiere = (USER_MATIERES_BY_GROUPE[groupeKey] ?? []).find((m) => m.key === matiereKey);
  if (!classe || !groupe || !matiere) return null;
  return { classe, groupe, matiere };
}

export function UserAppShell() {
  const year = new Date().getFullYear();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const screens = useBreakpoint();
  const isNarrow = !screens.md;

  const [siderCollapsed, setSiderCollapsed] = useState(false);
  const [classeKey, setClasseKey] = useState<string | undefined>();
  const [groupeKey, setGroupeKey] = useState<string | undefined>();
  const [matiereKey, setMatiereKey] = useState<string | undefined>();

  const selection = useMemo(
    () => courseSelectionFromSearchParams(searchParams),
    [searchParams],
  );

  const view = searchParams.get("view");

  /** Sélection header (peut précéder l’URL) — filtre le sider. */
  const headerSelection = useMemo(
    () => resolveSelection(classeKey, groupeKey, matiereKey),
    [classeKey, groupeKey, matiereKey],
  );

  const siderItems = useMemo(
    () => buildSiderModuleItems(headerSelection),
    [headerSelection],
  );

  const selectedKeys = useMemo(() => {
    const sel = headerSelection ?? selection;
    if (!sel) return [];
    return [selectedCoursMenuKey(sel, view)];
  }, [headerSelection, selection, view]);

  useEffect(() => {
    if (selection) {
      setClasseKey(selection.classe.key);
      setGroupeKey(selection.groupe.key);
      setMatiereKey(selection.matiere.key);
    } else {
      setClasseKey(undefined);
      setGroupeKey(undefined);
      setMatiereKey(undefined);
    }
  }, [selection]);

  useEffect(() => {
    setSiderCollapsed(isNarrow);
  }, [isNarrow]);

  const matiereOptions = useMemo(() => {
    if (!groupeKey) return [];
    return (USER_MATIERES_BY_GROUPE[groupeKey] ?? []).map((m) => ({
      value: m.key,
      label: m.label,
    }));
  }, [groupeKey]);

  const navigateSelection = (next: UserCourseSelection, keepView: boolean) => {
    const sameMatiere =
      selection?.matiere.key === next.matiere.key &&
      selection?.groupe.key === next.groupe.key;
    const viewToKeep =
      keepView && sameMatiere && view ? (view as CourseView) : undefined;
    const params = courseSelectionToSearchParams(
      next,
      viewToKeep ? { view: viewToKeep } : undefined,
    );
    navigate({ pathname: "/", search: `?${params.toString()}` });
  };

  const onClasseChange = (nextClasse: string) => {
    setClasseKey(nextClasse);
    const next = resolveSelection(nextClasse, groupeKey, matiereKey);
    if (next) navigateSelection(next, true);
  };

  const onGroupeChange = (nextGroupe: string) => {
    setGroupeKey(nextGroupe);
    const matieres = USER_MATIERES_BY_GROUPE[nextGroupe] ?? [];
    const nextMatiere =
      matiereKey && matieres.some((m) => m.key === matiereKey)
        ? matiereKey
        : matieres[0]?.key;
    setMatiereKey(nextMatiere);
    const next = resolveSelection(classeKey, nextGroupe, nextMatiere);
    if (next) navigateSelection(next, false);
  };

  const onMatiereChange = (nextMatiere: string) => {
    setMatiereKey(nextMatiere);
    const next = resolveSelection(classeKey, groupeKey, nextMatiere);
    if (next) navigateSelection(next, false);
  };

  const onCoursMenuClick: MenuProps["onClick"] = ({ key }) => {
    const picked = parseCoursMenuKey(key);
    if (!picked) return;
    const nextView = viewForMenuKey(key);
    const next = courseSelectionToSearchParams(picked, nextView ? { view: nextView } : undefined);
    navigate({ pathname: "/", search: `?${next.toString()}` });
    if (isNarrow) setSiderCollapsed(true);
  };

  const clearSelection = () => {
    navigate("/");
  };

  const toggleSider = () => setSiderCollapsed((c) => !c);

  const siderLabel = headerSelection
    ? `${headerSelection.classe.label} · ${headerSelection.matiere.label}`
    : "Modules";

  return (
    <Layout className="lexigo-user-shell">
      <Layout.Header className="lexigo-user-shell-header">
        <div className="lexigo-user-shell-header-inner">
          <div className="lexigo-user-shell-header-start">
            <Button
              type="text"
              className="lexigo-user-shell-sider-toggle"
              icon={siderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleSider}
              aria-label={siderCollapsed ? "Ouvrir le menu Cours" : "Réduire le menu Cours"}
            />
            <SkoliaLogoLink onClick={clearSelection} />
            <Link to="/" className="lexigo-user-shell-home" aria-label="Accueil" onClick={clearSelection}>
              <HomeOutlined />
            </Link>
            <div className="lexigo-user-shell-cours-selects" role="group" aria-label="Sélection du cours">
              <Select
                className="lexigo-user-shell-cours-select"
                placeholder="Classe"
                aria-label="Classe"
                value={classeKey}
                options={USER_CLASSES.map((c) => ({ value: c.key, label: c.label }))}
                onChange={onClasseChange}
                allowClear
                onClear={() => {
                  setClasseKey(undefined);
                  clearSelection();
                }}
              />
              <Select
                className="lexigo-user-shell-cours-select"
                placeholder="Groupe"
                aria-label="Groupe"
                value={groupeKey}
                options={USER_GROUPES.map((g) => ({ value: g.key, label: g.label }))}
                onChange={onGroupeChange}
                disabled={!classeKey}
                allowClear
                onClear={() => {
                  setGroupeKey(undefined);
                  setMatiereKey(undefined);
                  if (classeKey) navigate("/");
                }}
              />
              <Select
                className="lexigo-user-shell-cours-select lexigo-user-shell-cours-select--matiere"
                placeholder="Matière"
                aria-label="Matière"
                value={matiereKey}
                options={matiereOptions}
                onChange={onMatiereChange}
                disabled={!classeKey || !groupeKey || matiereOptions.length === 0}
                notFoundContent={
                  groupeKey && matiereOptions.length === 0 ? "Bientôt disponible" : undefined
                }
                allowClear
                onClear={() => {
                  setMatiereKey(undefined);
                  if (classeKey) navigate("/");
                }}
              />
            </div>
          </div>
          <div className="lexigo-user-shell-header-end" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link to={CHILD_SELECT_PATH}>
              <Button type="primary" icon={<PlayCircleOutlined />} size="middle">
                Je suis un(e) élève
              </Button>
            </Link>
            <AdminNavAvatar variant="user" />
          </div>
        </div>
      </Layout.Header>

      <Layout className="lexigo-user-shell-body">
        <Layout.Sider
          className={`lexigo-user-shell-sider${isNarrow && !siderCollapsed ? " lexigo-user-shell-sider--overlay" : ""}`}
          width={232}
          collapsedWidth={isNarrow ? 0 : 64}
          collapsible
          collapsed={siderCollapsed}
          onCollapse={setSiderCollapsed}
          trigger={null}
          theme="light"
        >
          <div className="lexigo-user-shell-sider-inner">
            <div className="lexigo-user-shell-sider-label">{siderLabel}</div>
            {siderItems && siderItems.length > 0 ? (
              <Menu
                mode="inline"
                className="lexigo-user-shell-sider-menu"
                items={siderItems}
                selectedKeys={selectedKeys}
                onClick={onCoursMenuClick}
              />
            ) : (
              <Typography.Paragraph type="secondary" className="lexigo-user-shell-sider-empty">
                Choisis Classe, Groupe et Matière pour afficher les modules.
              </Typography.Paragraph>
            )}
          </div>
        </Layout.Sider>

        {isNarrow && !siderCollapsed ? (
          <button
            type="button"
            className="lexigo-user-shell-sider-mask"
            aria-label="Fermer le menu Cours"
            onClick={() => setSiderCollapsed(true)}
          />
        ) : null}

        <Layout.Content className="lexigo-user-shell-main">
          <UserCourseSelectionProvider selection={selection}>
            <Outlet />
          </UserCourseSelectionProvider>
        </Layout.Content>
      </Layout>

      <Layout.Footer className="lexigo-user-shell-footer">
        <span className="lexigo-user-shell-footer-text">
          © {year} {SKOLIA_SITE_DOMAIN}
          <DevScreensFooterLink />
        </span>
      </Layout.Footer>
    </Layout>
  );
}
