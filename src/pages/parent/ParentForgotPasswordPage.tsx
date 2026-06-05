import React from "react";
import { Link } from "react-router-dom";
import { App, Button, Card, Form, Input, Result, Typography } from "antd";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { authErrorMessage } from "../../auth/authErrors";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import { PARENT_LOGIN_PATH } from "../../routes/appPaths";
import {
  parentAuthEmailPrefix,
  parentAuthInputClassName,
} from "./parentAuthFieldIcons";
import { parentAuthCardStyle } from "./parentAuthCardStyle";

type ForgotForm = { email: string };

export function ParentForgotPasswordPage() {
  const { requestPasswordReset } = useParentAuth();
  const { message } = App.useApp();
  const [form] = Form.useForm<ForgotForm>();
  const [submitting, setSubmitting] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <Card style={parentAuthCardStyle}>
        <Typography.Text type="danger">
          Supabase non configuré. Vérifie VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans .env.
        </Typography.Text>
      </Card>
    );
  }

  async function onFinish(values: ForgotForm) {
    setSubmitting(true);
    try {
      const { error } = await requestPasswordReset(values.email);
      if (error) {
        message.error(authErrorMessage(error));
        return;
      }
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <Card style={parentAuthCardStyle}>
        <Result
          status="success"
          title="Email envoyé"
          subTitle="Si un compte existe avec cette adresse, tu recevras un lien pour choisir un nouveau mot de passe. Pense à vérifier les indésirables."
          extra={
            <Link to={PARENT_LOGIN_PATH}>
              <Button type="primary">Retour à la connexion</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <Card title="Mot de passe oublié" style={parentAuthCardStyle}>
      <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
        Indique ton email. Tu recevras un lien pour définir un nouveau mot de passe.
      </Typography.Paragraph>
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Email requis" },
            { type: "email", message: "Email invalide" },
          ]}
        >
          <Input
            autoComplete="email"
            size="large"
            prefix={parentAuthEmailPrefix}
            className={parentAuthInputClassName}
          />
        </Form.Item>
        <Form.Item style={{ marginBottom: 8 }}>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Envoyer le lien
          </Button>
        </Form.Item>
      </Form>
      <Typography.Text type="secondary">
        <Link to={PARENT_LOGIN_PATH}>Retour à la connexion</Link>
      </Typography.Text>
    </Card>
  );
}
