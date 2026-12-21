import styles from './RestaurantStateBox.module.css'

export interface RestaurantStateBoxProps {
  variant: 'loading' | 'empty' | 'error'
  icon?: string
  title?: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function RestaurantStateBox({
  variant,
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: RestaurantStateBoxProps) {
  const role = variant === 'error' ? 'alert' : 'status'

  return (
    <div
      className={styles.box}
      role={role}
      aria-live={variant === 'loading' ? 'polite' : undefined}
    >
      {variant === 'loading' ? (
        <div className={styles.loaderDots} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ) : (
        icon && (
          <span
            className={`material-symbols-rounded material-symbols-rounded--lg ${styles.icon}${variant === 'empty' ? '' : ` ${styles.iconAccent}`}`}
            aria-hidden="true"
          >
            {icon}
          </span>
        )
      )}

      {title && <h2 className={styles.title}>{title}</h2>}
      <p className={styles.description}>{description}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          className={styles.actionButton}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
