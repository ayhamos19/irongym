import { motion } from 'framer-motion';

export function PageHeader({ title, highlight, subtitle, action }) {
  return (
    <div className="flex justify-between items-end flex-wrap gap-4 mb-9">
      <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
        <h1 className="page-title">
          {title} <span>{highlight}</span>
        </h1>
        {subtitle && <p className="text-text-muted mt-1.5">{subtitle}</p>}
      </motion.div>
      {action && (
        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
          {action}
        </motion.div>
      )}
    </div>
  );
}

export function Page({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}
