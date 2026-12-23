import styles from './HelpfulButton.module.css'

interface HelpfulButtonProps {
  count: number
  isPressed: boolean
  /** 본인 후기에는 누를 수 없어 개수만 보여 준다 */
  isOwn: boolean
  isWorking: boolean
  onToggle: () => void
}

export function HelpfulButton({
  count,
  isPressed,
  isOwn,
  isWorking,
  onToggle,
}: HelpfulButtonProps) {
  if (isOwn) {
    return <span className={styles.own}>내 후기 · 도움돼요 {count}</span>
  }
  return (
    <button
      type="button"
      className={`${styles.button}${isPressed ? ` ${styles.pressed}` : ''}`}
      aria-pressed={isPressed}
      aria-disabled={isWorking}
      onClick={onToggle}
    >
      <span
        className={`material-symbols-rounded material-symbols-rounded--sm${isPressed ? ' material-symbols-rounded--filled' : ''}`}
        aria-hidden="true"
      >
        thumb_up
      </span>
      도움돼요 {count}
    </button>
  )
}
