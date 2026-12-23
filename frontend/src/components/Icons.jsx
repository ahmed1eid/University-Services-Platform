export function Icon({ name = '', className = '', size = 20, ...props }) {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
      }}
      {...props}
    >
      {name ? name.charAt(0).toUpperCase() : '•'}
    </span>
  );
}

export default Icon;
