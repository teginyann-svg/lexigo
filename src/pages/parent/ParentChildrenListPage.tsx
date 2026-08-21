import React from "react";
import { Link } from "react-router-dom";
import {
  App,
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Space,
  Switch,
  Tag,
  Typography,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { fetchMyChildren, patchChild, type ChildSummary } from "../../api/me";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { syncHouseholdFromSession } from "../../auth/syncHousehold";
import {
  MAX_ACTIVE_CHILDREN,
  formatHarmosYear,
} from "./childConstants";
import { PARENT_CHILDREN_NEW_PATH } from "../../routes/appPaths";
import { ChildAvailableListsSection } from "./ChildAvailableListsSection";
import { ChildSlotAvatars } from "./ChildSlotAvatars";

type PinForm = { pin: string; pin_confirm: string };

export function ParentChildrenListPage() {
  const { session, user } = useParentAuth();
  const { message } = App.useApp();
  const [children, setChildren] = React.useState<ChildSummary[] | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [pinModalChild, setPinModalChild] = React.useState<ChildSummary | null>(null);
  const [pinForm] = Form.useForm<PinForm>();
  const [pinSubmitting, setPinSubmitting] = React.useState(false);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const reload = React.useCallback(async () => {
    if (!session) return;
    try {
      setChildren(await fetchMyChildren(session));
      if (user) await syncHouseholdFromSession(session, user.id);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
      setChildren([]);
    }
  }, [session, user]);

  React.useEffect(() => {
    void reload();
  }, [reload]);

  const activeCount = (children ?? []).filter((c) => c.is_active).length;
  const canAdd = activeCount < MAX_ACTIVE_CHILDREN;

  async function handleToggleActive(child: ChildSummary, next: boolean) {
    if (!session) return;
    setTogglingId(child.id);
    try {
      const updated = await patchChild(session, child.id, { is_active: next });
      setChildren((prev) => (prev ?? []).map((c) => (c.id === updated.id ? updated : c)));
      message.success(next ? "Enfant activé" : "Enfant désactivé");
    } catch (e) {
      message.error(e instanceof Error ? e.message : String(e));
    } finally {
      setTogglingId(null);
    }
  }

  async function handlePinReset(values: PinForm) {
    if (!session || !pinModalChild) return;
    if (values.pin !== values.pin_confirm) {
      message.error("Les deux PIN ne correspondent pas");
      return;
    }

    setPinSubmitting(true);
    try {
      await patchChild(session, pinModalChild.id, { pin: values.pin });
      message.success("PIN mis à jour");
      pinForm.resetFields();
      setPinModalChild(null);
    } catch (e) {
      message.error(e instanceof Error ? e.message : String(e));
    } finally {
      setPinSubmitting(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Enfants
          </Typography.Title>
          <Typography.Text type="secondary">
            {activeCount} / {MAX_ACTIVE_CHILDREN} actifs
          </Typography.Text>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
          <ChildSlotAvatars children={children} />
          {canAdd ? (
            <Link to={PARENT_CHILDREN_NEW_PATH}>
              <Button type="primary" icon={<PlusOutlined />}>
                Ajouter
              </Button>
            </Link>
          ) : (
            <Button type="primary" icon={<PlusOutlined />} disabled title="Limite de 3 enfants actifs">
              Ajouter
            </Button>
          )}
        </div>
      </section>

      {loadError ? (
        <Typography.Text type="danger">{loadError}</Typography.Text>
      ) : children === null ? (
        <Empty description="Chargement…" />
      ) : children.length === 0 ? (
        <Card style={{ borderRadius: 10 }}>
          <Empty description="Aucun enfant pour l’instant">
            {canAdd && (
              <Link to={PARENT_CHILDREN_NEW_PATH}>
                <Button type="primary">Ajouter un enfant</Button>
              </Link>
            )}
          </Empty>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {children.map((child) => (
            <Card key={child.id} style={{ borderRadius: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <Typography.Text strong style={{ fontSize: 16 }}>
                      {child.display_name}
                    </Typography.Text>
                    <Typography.Text type="secondary" style={{ display: "block", marginTop: 4 }}>
                      {formatHarmosYear(child.harmos_year)}
                    </Typography.Text>
                  </div>
                  <Space>
                    {!child.is_active && <Tag>Désactivé</Tag>}
                    <Switch
                      checked={child.is_active}
                      loading={togglingId === child.id}
                      checkedChildren="Actif"
                      unCheckedChildren="Inactif"
                      onChange={(checked) => void handleToggleActive(child, checked)}
                    />
                  </Space>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {child.languages.map((lang) => (
                    <Tag key={lang}>{lang}</Tag>
                  ))}
                </div>

                <ChildAvailableListsSection
                  session={session}
                  childId={child.id}
                  displayName={child.display_name}
                  harmosYear={child.harmos_year}
                />

                <section style={{ paddingTop: 8, paddingBottom: 8 }}>
                  <Button onClick={() => setPinModalChild(child)}>Modifier le PIN</Button>
                </section>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        title={pinModalChild ? `PIN — ${pinModalChild.display_name}` : "PIN"}
        open={Boolean(pinModalChild)}
        onCancel={() => {
          pinForm.resetFields();
          setPinModalChild(null);
        }}
        footer={null}
        destroyOnClose
      >
        <Form form={pinForm} layout="vertical" onFinish={handlePinReset} requiredMark={false}>
          <Form.Item
            name="pin"
            label="Nouveau PIN"
            rules={[
              { required: true, message: "PIN requis" },
              { pattern: /^\d{4,6}$/, message: "4 à 6 chiffres" },
            ]}
          >
            <Input.Password inputMode="numeric" autoComplete="new-password" maxLength={6} />
          </Form.Item>
          <Form.Item
            name="pin_confirm"
            label="Confirmer"
            dependencies={["pin"]}
            rules={[
              { required: true, message: "Confirmation requise" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("pin") === value) return Promise.resolve();
                  return Promise.reject(new Error("Les PIN ne correspondent pas"));
                },
              }),
            ]}
          >
            <Input.Password inputMode="numeric" autoComplete="new-password" maxLength={6} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={pinSubmitting} block>
            Enregistrer
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
