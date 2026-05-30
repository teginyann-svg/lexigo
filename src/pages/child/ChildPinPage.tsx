import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { App, Button, Card, Form, Input, Typography } from "antd";
import { verifyChildPin } from "../../api/child";
import { findHouseholdChild, isChildInHousehold } from "../../auth/householdStorage";
import { useChildSession } from "../../auth/ChildSessionContext";
import { childPlayPath, CHILD_SELECT_PATH } from "../../routes/appPaths";

type PinForm = { pin: string };

export function ChildPinPage() {
  const { childId } = useParams<{ childId: string }>();
  const { setSession, isSessionForChild } = useChildSession();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<PinForm>();
  const [submitting, setSubmitting] = React.useState(false);

  const householdChild = childId ? findHouseholdChild(childId) : undefined;

  React.useEffect(() => {
    if (childId && isSessionForChild(childId)) {
      navigate(childPlayPath(childId), { replace: true });
    }
  }, [childId, isSessionForChild, navigate]);

  React.useEffect(() => {
    if (childId && !isChildInHousehold(childId)) {
      message.warning("Profil inconnu sur cet appareil");
      navigate(CHILD_SELECT_PATH, { replace: true });
    }
  }, [childId, message, navigate]);

  if (!childId) {
    return (
      <Typography.Text type="danger">
        Enfant introuvable. <Link to={CHILD_SELECT_PATH}>Retour</Link>
      </Typography.Text>
    );
  }

  const activeChildId = childId;

  async function onFinish(values: PinForm) {
    setSubmitting(true);
    try {
      const result = await verifyChildPin(activeChildId, values.pin);
      setSession({
        childSessionToken: result.childSessionToken,
        childId: result.child.id,
        displayName: result.child.displayName,
        studentProfileId: result.studentProfileId,
        expiresAt: result.expiresAt,
      });
      message.success(`Bonjour ${result.child.displayName} !`);
      navigate(childPlayPath(activeChildId), { replace: true });
    } catch (e) {
      message.error(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 420, margin: "0 auto" }}>
      <section>
        <Typography.Title level={2} style={{ margin: 0 }}>
          {householdChild ? `Salut ${householdChild.display_name} !` : "Entre ton PIN"}
        </Typography.Title>
        <Typography.Text type="secondary">
          4 à 6 chiffres — demande à ton parent si tu l&apos;as oublié.
        </Typography.Text>
      </section>

      <Card style={{ borderRadius: 10 }}>
        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            name="pin"
            label="PIN"
            rules={[
              { required: true, message: "PIN requis" },
              { pattern: /^\d{4,6}$/, message: "4 à 6 chiffres" },
            ]}
          >
            <Input.Password
              size="large"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              autoFocus
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Jouer
          </Button>
        </Form>
      </Card>

      <Typography.Text type="secondary" style={{ fontSize: 13, textAlign: "center" }}>
        <Link to={CHILD_SELECT_PATH}>← Choisir un autre enfant</Link>
      </Typography.Text>
    </div>
  );
}
