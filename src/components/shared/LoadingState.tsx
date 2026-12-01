interface LoadingStateProps {
  message: string
  className?: string
  spinnerClassName?: string
}

function LoadingState({
  message,
  className = '',
  spinnerClassName = '',
}: LoadingStateProps) {
  return (
    <div
      className={className}
      role="status"
      aria-live="polite"
    >
      <div className={spinnerClassName} aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}

export default LoadingState