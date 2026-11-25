import './YarnLoader.css'

/** Indicador de carga a pantalla completa: un ovillo que rueda dejando su hilo. */
export function YarnLoader({ label }: { label: string }) {
  return (
    <div className="yarn-loader" role="status">
      <svg className="yarn-loader__svg" viewBox="0 0 160 72" width={160} height={72} fill="none" strokeLinecap="round" aria-hidden="true">
        {/* pathLength=1: el hilo se dibuja a la vez que avanza el ovillo */}
        <path className="yarn-loader__thread" pathLength={1} d="M8 64C17 58 25 58 34 63S51 68 60 63S77 58 86 63S103 68 112 64L130 64" />
        <g className="yarn-loader__roll">
          <g className="yarn-loader__ball">
            <circle className="yarn-loader__body" cx="130" cy="40" r="24" />
            <path d="M110 33C123 24 137 24 150 33M107 43C122 34 138 34 153 43M112 53C124 45 136 45 148 53" />
            <path d="M120 19C116 31 117 44 124 55M140 19C144 31 143 44 136 55" />
          </g>
        </g>
      </svg>
      <span className="text-body">{label}</span>
    </div>
  )
}
