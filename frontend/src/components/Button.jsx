function Button({ children, variant = 'primary', className = '', type = 'button', disabled = false, ...props }) {
  const style = variant === 'secondary' ? 'secondary-button' : 'primary-button';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${style} inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
