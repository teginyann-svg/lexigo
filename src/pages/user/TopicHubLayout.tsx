import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Breadcrumb, Button, Card, Collapse, Tag, Typography } from "antd";
import { ReadOutlined, RightOutlined } from "@ant-design/icons";
import type { BreadcrumbProps } from "antd";

export type TopicHubSecondaryLink = {
  label: string;
  to: { pathname: string; search: string };
};

type TopicHubShellProps = {
  className?: string;
  breadcrumbItems: NonNullable<BreadcrumbProps["items"]>;
  icon: ReactNode;
  title: string;
  classeLabel: string;
  lead: string;
  children: ReactNode;
};

/** En-tête commun des hubs matière (Grammaire, L’écrit, Conjugaison…). */
export function TopicHubShell(props: TopicHubShellProps) {
  const { className, breadcrumbItems, icon, title, classeLabel, lead, children } = props;
  return (
    <div className={`lexigo-math-catalog lexigo-topic-hub${className ? ` ${className}` : ""}`}>
      <Breadcrumb className="lexigo-math-catalog-breadcrumb" items={breadcrumbItems} />
      <header className="lexigo-topic-hub-hero">
        <div className="lexigo-topic-hub-hero-icon" aria-hidden>
          {icon}
        </div>
        <div className="lexigo-topic-hub-hero-copy">
          <Typography.Title level={2} className="lexigo-topic-hub-hero-title">
            {title}
          </Typography.Title>
          <Typography.Paragraph className="lexigo-topic-hub-hero-lead">{lead}</Typography.Paragraph>
        </div>
        <Typography.Text className="lexigo-topic-hub-hero-classe">{classeLabel}</Typography.Text>
      </header>
      {children}
    </div>
  );
}

type TopicHubCardProps = {
  index: number;
  title: string;
  summary: string;
  tagLabel: string;
  openTo: { pathname: string; search: string };
  openIcon?: ReactNode;
  openLabel?: string;
  secondarySectionLabel?: string;
  secondaryLinks?: readonly TopicHubSecondaryLink[];
  aside?: ReactNode;
  cardClassName?: string;
};

export function TopicHubCard(props: TopicHubCardProps) {
  const {
    index,
    title,
    summary,
    tagLabel,
    openTo,
    openIcon = <ReadOutlined />,
    openLabel = "Cours",
    secondarySectionLabel = "Exercices",
    secondaryLinks,
    aside,
    cardClassName,
  } = props;

  const exerciseCount = secondaryLinks?.length ?? 0;
  const accordionLabel =
    exerciseCount > 0
      ? `${secondarySectionLabel} (${exerciseCount})`
      : secondarySectionLabel;

  return (
    <Card
      className={`lexigo-topic-hub-card${cardClassName ? ` ${cardClassName}` : ""}`}
      variant="borderless"
      styles={{ body: { padding: 0 } }}
    >
      <div
        className={`lexigo-topic-hub-card-body${aside ? " lexigo-topic-hub-card-body--with-aside" : ""}`}
      >
        <div className="lexigo-topic-hub-card-main">
          <div className="lexigo-topic-hub-card-top">
            <span className="lexigo-topic-hub-card-index" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
            <Tag className="lexigo-topic-hub-card-tag">{tagLabel}</Tag>
          </div>

          <div className="lexigo-topic-hub-card-content">
            <Typography.Title level={4} className="lexigo-topic-hub-card-title">
              {title}
            </Typography.Title>
            <Typography.Paragraph className="lexigo-topic-hub-card-summary">
              {summary}
            </Typography.Paragraph>
            <Link to={openTo} className="lexigo-topic-hub-card-open">
              <Button type="primary" icon={openIcon}>
                {openLabel}
              </Button>
            </Link>
          </div>

          {secondaryLinks && secondaryLinks.length > 0 ? (
            <div className="lexigo-topic-hub-card-actions">
              <Collapse
                className="lexigo-topic-hub-secondary-collapse"
                ghost
                expandIconPosition="end"
                items={[
                  {
                    key: "exercices",
                    label: (
                      <Typography.Text className="lexigo-topic-hub-secondary-label">
                        {accordionLabel}
                      </Typography.Text>
                    ),
                    children: (
                      <div className="lexigo-topic-hub-secondary">
                        {secondaryLinks.map((link) => (
                          <Link
                            key={link.to.search}
                            className="lexigo-topic-hub-secondary-link"
                            to={link.to}
                          >
                            <span>{link.label}</span>
                            <RightOutlined aria-hidden />
                          </Link>
                        ))}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          ) : null}
        </div>
        {aside ? <div className="lexigo-topic-hub-card-aside">{aside}</div> : null}
      </div>
    </Card>
  );
}

export function topicHubExerciceLabel(quizTitle: string, questionCount: number): string {
  const raw = quizTitle.replace(/^Exercice\s*:\s*/i, "").trim();
  const capitalized =
    raw.length > 0 ? raw.charAt(0).toLocaleUpperCase("fr-CH") + raw.slice(1) : raw;
  return `${capitalized} (${questionCount} question${questionCount > 1 ? "s" : ""})`;
}
