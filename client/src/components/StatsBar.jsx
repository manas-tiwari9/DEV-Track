import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BellRing,
  Briefcase,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { APPLICATION_STATUSES } from "../services/api";

const CUSHION_EASE = [0.4, 0, 0.2, 1];

function AnimatedNumber({ value, suffix = "" }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 450;
    const startTime = performance.now();
    let frameId;

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
}

export default function StatsBar({ stats }) {
  const {
    total = 0,
    byStatus = {},
    responseRate = 0,
    upcomingFollowUps = 0,
  } = stats || {};

  const cards = [
    {
      label: "Total Tracked",
      value: total,
      suffix: "",
      icon: Briefcase,
      tone: "neutral",
    },
    {
      label: "In Interview",
      value: byStatus.Interview || 0,
      suffix: "",
      icon: MessageSquare,
      tone: "amber",
    },
    {
      label: "Offers",
      value: byStatus.Offer || 0,
      suffix: "",
      icon: CheckCircle2,
      tone: "green",
    },
    {
      label: "Response Rate",
      value: responseRate,
      suffix: "%",
      icon: TrendingUp,
      tone: "indigo",
    },
    {
      label: "Due Follow-ups",
      value: upcomingFollowUps,
      suffix: "",
      icon: BellRing,
      tone: "rose",
    },
  ];

  return (
    <motion.section
      className="stats-section"
      aria-label="Pipeline metrics"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08, ease: CUSHION_EASE }}
    >
      <div className="stats-grid">
        {cards.map(({ label, value, suffix, icon: Icon, tone }, idx) => (
          <motion.div
            key={label}
            className={`stat-card stat-card--${tone}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: 0.05 * idx,
              ease: CUSHION_EASE,
            }}
            whileHover={{ y: -2 }}
          >
            <div className="stat-card__top">
              <span className="stat-card__label">{label}</span>
              <Icon size={18} className="stat-card__icon" />
            </div>
            <div className="stat-card__value">
              <AnimatedNumber value={value} suffix={suffix} />
            </div>
          </motion.div>
        ))}
      </div>

      {total > 0 && (
        <div className="pipeline-bar-card">
          <div className="pipeline-bar-card__header">
            <span>Pipeline Distribution</span>
            <span>{total} total</span>
          </div>
          <div
            className="pipeline-bar"
            role="img"
            aria-label="Pipeline stage distribution"
          >
            {APPLICATION_STATUSES.map((status) => {
              const count = byStatus[status] || 0;
              if (!count) return null;
              const pct = (count / total) * 100;
              return (
                <motion.div
                  key={status}
                  className={`pipeline-bar__seg pipeline-bar__seg--${status.toLowerCase()}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5, ease: CUSHION_EASE }}
                  title={`${status}: ${count}`}
                />
              );
            })}
          </div>
          <div className="pipeline-legend">
            {APPLICATION_STATUSES.map((status) => (
              <span key={status} className="pipeline-legend__item">
                <i
                  className={`legend-dot legend-dot--${status.toLowerCase()}`}
                />
                {status}: <strong>{byStatus[status] || 0}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
}
