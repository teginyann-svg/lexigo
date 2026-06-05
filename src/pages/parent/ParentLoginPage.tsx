import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { App, Button, Card, Checkbox, Form, Input, Typography } from "antd";
import { useParentAuth } from "../../auth/ParentAuthContext";
import { authErrorMessage } from "../../auth/authErrors";
import {
  clearStoredParentLogin,
  readStoredParentLogin,
  writeStoredParentLogin,
} from "../../auth/parentLoginStorage";
import { PARENT_APP_PATH, PARENT_FORGOT_PASSWORD_PATH, PARENT_SIGNUP_PATH } from "../../routes/appPaths";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import {
  parentAuthEmailPrefix,
  parentAuthInputClassName,
  parentAuthPasswordPrefix,
} from "./parentAuthFieldIcons";
import { parentAuthCardStyle } from "./parentAuthCardStyle";

type LoginForm = {
  email: string;
  password: string;
  remember: boolean;
};

export function ParentLoginPage() {
  const { signIn } = useParentAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const storedLogin = React.useMemo(() => readStoredParentLogin(), []);
  const [hasStoredLogin, setHasStoredLogin] = React.useState(Boolean(storedLogin));
  const [form] = Form.useForm<LoginForm>();
  const [submitting, setSubmitting] = React.useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <Card style={parentAuthCardStyle}>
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
      const email = values.email.trim();
      const { error } = await signIn(email, values.password);
      if (error) {
        message.error(authErrorMessage(error));
        return;
      }
      if (values.remember) {
        writeStoredParentLogin(email, values.password);
        setHasStoredLogin(true);
      } else {
        clearStoredParentLogin();
        setHasStoredLogin(false);
      }
      message.success("Connecté");
      navigate(from, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  function forgetStoredLogin() {
    clearStoredParentLogin();
    form.setFieldsValue({ email: "", password: "", remember: false });
    setHasStoredLogin(false);
    message.info("Identifiants oubliés sur cet appareil");
  }

  return (
    <Card title="Connexion" style={parentAuthCardStyle}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        initialValues={{
          email: storedLogin?.email ?? "",
          password: storedLogin?.password ?? "",
          remember: Boolean(storedLogin),
        }}
      >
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
          label={
            <span className="lexigo-parent-auth-password-label">
              <span>Mot de passe</span>
              <Link to={PARENT_FORGOT_PASSWORD_PATH} className="lexigo-parent-auth-forgot-link">
                Mot de passe oublié ?
              </Link>
            </span>
          }
          rules={[{ required: true, message: "Mot de passe requis" }]}
        >
          <Input.Password
            autoComplete="current-password"
            size="large"
            prefix={parentAuthPasswordPrefix}
            className={parentAuthInputClassName}
          />
        </Form.Item>
        <Form.Item name="remember" valuePropName="checked" style={{ marginBottom: 12 }}>
          <Checkbox>Mémoriser sur cet appareil</Checkbox>
        </Form.Item>
        <Form.Item style={{ marginBottom: 8 }}>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            Se connecter
          </Button>
        </Form.Item>
      </Form>
      {hasStoredLogin ? (
        <Typography.Text type="secondary" style={{ display: "block", marginBottom: 8, fontSize: 13 }}>
          <Button type="link" style={{ padding: 0, height: "auto" }} onClick={forgetStoredLogin}>
            Oublier les identifiants enregistrés
          </Button>
        </Typography.Text>
      ) : null}
      <Typography.Text type="secondary">
        Pas encore de compte ? <Link to={PARENT_SIGNUP_PATH}>Créer un compte</Link>
      </Typography.Text>
    </Card>
  );
}
