import styles from './TransactionTable.module.css'

export function SkeletonRow() {
  return (
    <tr className={styles.skeletonRow}>
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i}>
          <div className={styles.skeletonBlock} />
        </td>
      ))}
    </tr>
  )
}
