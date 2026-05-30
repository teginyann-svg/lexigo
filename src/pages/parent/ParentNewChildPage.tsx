import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { App, Button, Card, Checkbox, Form, Input, Select, Typography } from "antd";
import { createChild } from "../../api/me";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { syncHouseholdFromSession } from "../../auth/syncHousehold";
import {
  CHILD_LANGUAGE_OPTIONS,
  HARMOS_YEAR_OPTIONS,
  MAX_ACTIVE_CHILDREN,
  formatHarmosYear,
} from "./childConstants";
import { PARENT_CHILDREN_PATH } from "../../routes/appPaths";

type NewChildForm = {
  display_name: string;
  harmos_year: number;
  languages: string[];
  pin: string;
  pin_confirm: string;
};

export function ParentNewChildPage() {
  const { session, refreshProfile, user } = useParentAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<NewChildForm>();
  const [submitting, setSubmitting] = React.useState(false);

  async function onFinish(values: NewChildForm) {
    if (values.pin !== values.pin_confirm) {
      message.error("Les deux PIN ne correspondent pas");
      return;
    }

    setSubmitting(true);
    try {
      await createChild(session, {
        display_name: values.display_name.trim(),
        harmos_year: values.harmos_year,
        languages: values.languages,
        pin: values.pin,
      });
      await refreshProfile();
      if (session && user) {
        await syncHouseholdFromSession(session, user.id);
      }
      message.success("Enfant ajouté");
      navigate(PARENT_CHILDREN_PATH, { replace: true });
    } catch (e) {
      message.error(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Ajouter un enfant
        </Typography.Title>
        <Typography.Text type="secondary">
          Jusqu’à {MAX_ACTIVE_CHILDREN} enfants actifs · PIN de 4 à 6 chiffres
        </Typography.Text>
      </section>

      <Card style={{ borderRadius: 10, maxWidth: 520 }}>
        <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            name="display_name"
            label="Prénom"
            rules={[{ required: true, message: "Prénom requis" }]}
          >
            <Input size="large" autoComplete="off" maxLength={50} />
          </Form.Item>

          <Form.Item
            name="harmos_year"
            label="Année Harmos"
            rules={[{ required: true, message: "Année requise" }]}
          >
            <Select
              size="large"
              placeholder="Choisir"
              options={HARMOS_YEAR_OPTIONS.map((y) => ({
                value: y,
                label: formatHarmosYear(y),
              }))}
            />
          </Form.Item>

          <Form.Item
            name="languages"
            label="Langue(s)"
            rules={[{ required: true, message: "Au moins une langue" }]}
          >
            <Checkbox.Group
              options={CHILD_LANGUAGE_OPTIONS.map((lang) => ({ label: lang, value: lang }))}
            />
          </Form.Item>

          <Form.Item
            name="pin"
            label="PIN enfant"
            rules={[
              { required: true, message: "PIN requis" },
              { pattern: /^\d{4,6}$/, message: "4 à 6 chiffres" },
            ]}
            extra="L’enfant utilisera ce code pour accéder au jeu."
          >
            <Input.Password size="large" inputMode="numeric" autoComplete="new-password" maxLength={6} />
          </Form.Item>

          <Form.Item
            name="pin_confirm"
            label="Confirmer le PIN"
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
            <Input.Password size="large" inputMode="numeric" autoComplete="new-password" maxLength={6} />
          </Form.Item>

          <section
            style={{
              display: "flex",
              gap: 12,
              paddingTop: 8,
              paddingBottom: 8,
            }}
          >
            <Button type="primary" htmlType="submit" size="large" loading={submitting}>
              Créer le profil
            </Button>
            <Link to={PARENT_CHILDREN_PATH}>
              <Button size="large">Annuler</Button>
            </Link>
          </section>
        </Form>
      </Card>
    </div>
  );
}
