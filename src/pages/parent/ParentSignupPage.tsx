import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { App, Button, Card, Form, Input, Typography } from "antd";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { authErrorMessage } from "../../auth/authErrors";
import { PARENT_APP_PATH, PARENT_LOGIN_PATH } from "../../routes/appPaths";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import { SKOLIA_NAME } from "../../brand";
import {
  parentAuthEmailPrefix,
  parentAuthInputClassName,
  parentAuthPasswordPrefix,
} from "./parentAuthFieldIcons";

type SignupForm = {
  email: string;
  password: string;
  confirm: string;
};

export function ParentSignupPage() {
  const { signUp } = useParentAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<SignupForm>();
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

  async function onFinish(values: SignupForm) {
    setSubmitting(true);
    try {
      const { error, needsEmailConfirm } = await signUp(values.email.trim(), values.password);
      if (error) {
        message.error(authErrorMessage(error));
        return;
      }
      if (needsEmailConfirm) {
        message.success("Compte créé. Vérifie ta boîte mail pour confirmer, puis connecte-toi.");
        navigate(PARENT_LOGIN_PATH, { replace: true });
        return;
      }
      message.success("Compte créé");
      navigate(PARENT_APP_PATH, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card
      title="Créer un compte parent"
      style={{ width: "100%", maxWidth: 420, borderRadius: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
    >
      <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
        {`Compte ${SKOLIA_NAME}\u00a0: il te permettra de suivre la progression de ton enfant et de gérer ses profils et son accès aux jeux.`}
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
            S&apos;inscrire
          </Button>
        </Form.Item>
      </Form>
      <Typography.Text type="secondary">
        Déjà un compte ? <Link to={PARENT_LOGIN_PATH}>Se connecter</Link>
      </Typography.Text>
    </Card>
  );
}
