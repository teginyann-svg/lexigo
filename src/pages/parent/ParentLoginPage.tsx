import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { App, Button, Card, Form, Input, Typography } from "antd";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { authErrorMessage } from "../../auth/authErrors";
import { PARENT_APP_PATH, PARENT_SIGNUP_PATH } from "../../routes/appPaths";
import { isSupabaseConfigured } from "../../lib/supabaseClient";

type LoginForm = {
  email: string;
  password: string;
};

export function ParentLoginPage() {
  const { signIn } = useParentAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const [form] = Form.useForm<LoginForm>();
  const [submitting, setSubmitting] = React.useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <Card style={{ width: "100%", maxWidth: 420, borderRadius: 10 }}>
        <Typography.Text type="danger">
          Supabase non configuré. Vérifie VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans .env.
        </Typography.Text>
      </Card>
    );
  }

  const from = (location.state as { from?: string } | null)?.from ?? PARENT_APP_PATH;

  async function onFinish(values: LoginForm) {
    setSubmitting(true);
    try {
      const { error } = await signIn(values.email.trim(), values.password);
      if (error) {
        message.error(authErrorMessage(error));
        return;
      }
      message.success("Connecté");
      navigate(from, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card
      title="Connexion"
      style={{ width: "100%", maxWidth: 420, borderRadius: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
    >
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Email requis" },
            { type: "email", message: "Email invalide" },
          ]}
        >
          <Input autoComplete="email" size="large" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Mot de passe"
          rules={[{ required: true, message: "Mot de passe requis" }]}
        >
          <Input.Password autoComplete="current-password" size="large" />
        </Form.Item>
        <Form.Item style={{ marginBottom: 8 }}>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Se connecter
          </Button>
        </Form.Item>
      </Form>
      <Typography.Text type="secondary">
        Pas encore de compte ? <Link to={PARENT_SIGNUP_PATH}>Créer un compte</Link>
      </Typography.Text>
    </Card>
  );
}
