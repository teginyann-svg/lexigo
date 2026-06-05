import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { App, Button, Card, Form, Input, Result, Spin, Typography } from "antd";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { authErrorMessage } from "../../auth/authErrors";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import { PARENT_APP_PATH, PARENT_FORGOT_PASSWORD_PATH, PARENT_LOGIN_PATH } from "../../routes/appPaths";
import { parentAuthInputClassName, parentAuthPasswordPrefix } from "./parentAuthFieldIcons";
import { parentAuthCardStyle } from "./parentAuthCardStyle";

type ResetForm = {
  password: string;
  confirm: string;
};

function hashLooksLikeRecovery(): boolean {
  const hash = window.location.hash;
  return hash.includes("type=recovery") || hash.includes("type=password_recovery");
}

export function ParentResetPasswordPage() {
  const { updatePassword, passwordRecoveryActive, loading: authLoading } = useParentAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<ResetForm>();
  const [submitting, setSubmitting] = React.useState(false);

  const recoveryReady = passwordRecoveryActive || hashLooksLikeRecovery();

  if (!isSupabaseConfigured()) {
    return (
      <Card style={parentAuthCardStyle}>
        <Typography.Text type="danger">
          Supabase non configuré. Vérifie VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans .env.
        </Typography.Text>
      </Card>
    );
  }

  if (authLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!recoveryReady) {
    return (
      <Card style={parentAuthCardStyle}>
        <Result
          status="warning"
          title="Lien invalide ou expiré"
          subTitle="Demande un nouveau lien de réinitialisation depuis la page de connexion."
          extra={
            <Link to={PARENT_FORGOT_PASSWORD_PATH}>
              <Button type="primary">Mot de passe oublié</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  async function onFinish(values: ResetForm) {
    setSubmitting(true);
    try {
      const { error } = await updatePassword(values.password);
      if (error) {
        message.error(authErrorMessage(error));
        return;
      }
      message.success("Mot de passe mis à jour");
      navigate(PARENT_APP_PATH, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card title="Nouveau mot de passe" style={parentAuthCardStyle}>
      <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
        Choisis un nouveau mot de passe pour ton compte parent.
      </Typography.Paragraph>
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="password"
          label="Mot de passe"
          rules={[
            { required: true, message: "Mot de passe requis" },
            { min: 6, message: "6 caractères minimum" },
          ]}
        >
          <Input.Password
            autoComplete="new-password"
            size="large"
            prefix={parentAuthPasswordPrefix}
            className={parentAuthInputClassName}
          />
        </Form.Item>
        <Form.Item
          name="confirm"
          label="Confirmer le mot de passe"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Confirme le mot de passe" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("password") === value) return Promise.resolve();
                return Promise.reject(new Error("Les mots de passe ne correspondent pas"));
              },
            }),
          ]}
        >
          <Input.Password
            autoComplete="new-password"
            size="large"
            prefix={parentAuthPasswordPrefix}
            className={parentAuthInputClassName}
          />
        </Form.Item>
        <Form.Item style={{ marginBottom: 8 }}>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Enregistrer
          </Button>
        </Form.Item>
      </Form>
      <Typography.Text type="secondary">
        <Link to={PARENT_LOGIN_PATH}>Retour à la connexion</Link>
      </Typography.Text>
    </Card>
  );
}
