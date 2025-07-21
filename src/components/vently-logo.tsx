export function VentlyLogo({
  isWhite = false,
  size = 45,
}: { isWhite?: boolean; size?: number }) {
  const svgPaths = {
    ventlyLogo:
      'M20.0409 22.2611C16.2781 22.2611 13.8241 8.51882 13.8241 1.40225C13.1697 0.884187 11.2393 -0.119221 8.75256 0.0116581C5.64417 0.175257 0 1.23866 0 7.61902C0 14.6538 7.52556 32.9769 20.0409 32.9769C32.5562 32.9769 40.0818 14.6538 40.0818 7.61902C40.0818 1.23866 34.4376 0.175257 31.3292 0.0116581C28.8425 -0.119221 26.9121 0.884187 26.2577 1.40225C26.2577 8.51882 23.8037 22.2611 20.0409 22.2611Z',
  };

  // The original SVG viewBox is 41x33, so scale proportionally
  const aspectRatio = 33 / 41;
  const width = size;
  const height = Math.round(size * aspectRatio);

  return (
    <div className='flex items-center justify-center'>
    <svg
      width={width}
      height={height}
      viewBox="0 0 41 33"
      className={`block size-full ${size === 45 ? 'shrink-1' : 'full-size'}`}
      style={{ display: 'block' }}
      aria-label="Vently logo"
    >
      <path
        d={svgPaths.ventlyLogo}
        fill={isWhite ? 'white' : 'url(#paint0_linear_1_6071)'}
      />
      {!isWhite && (
        <defs>
          <linearGradient
            id="paint0_linear_1_6071"
            x1="12.5971"
            y1="34.1221"
            x2="32.5542"
            y2="-0.246973"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#A546E1" />
            <stop offset="1" stopColor="#EA007A" />
          </linearGradient>
        </defs>
      )}
    </svg></div>
  );
}
