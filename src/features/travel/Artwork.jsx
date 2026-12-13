import './art.css'

const paths = {
  fuji: ['M1 20L9 8V5H15V8L23 20Z', 'M6 13L10 6H14L18 13L14 11L12 13L10 11Z', '#4079b9'],
  lake: ['M1 17L10 4H14L23 17ZM5 19H19L12 23Z', 'M8 10L11 5H13L16 10L12 8Z', '#35a4b9'],
  torii: ['M4 22V6H1V2L6 3H18L23 2V6H20V22H17V11H7V22ZM7 6V9H17V6Z', 'M2 9H22V11H2Z', '#e34b31'],
  tako: ['M3 17V10L6 5L10 3H15L20 6L22 11V16L18 20H7Z', 'M4 10L10 6L15 7L20 10L17 13L11 10L7 13Z', '#e69136'],
  deer: ['M6 10L1 3L7 5V1L11 8H13L17 1V5L23 3L18 10V16L14 22H10L6 16Z', 'M8 16L12 13L16 16L13 20H11Z', '#bc8042'],
  tower: ['M3 22L8 14L7 11H10L12 1L14 11H17L16 14L21 22H17L12 18L7 22Z', 'M7 11H17V13H7Z', '#ef7352'],
  snow: ['M7 10V5L10 2H15L18 5V10L22 14V19L18 22H6L2 19V14Z', 'M5 10H19V13H5Z', '#e3fbff', '#e5472c'],
  shell: ['M8 22L1 12L2 6L8 3H16L22 6L23 12L16 22Z', 'M4 8L10 17L9 5L12 16L16 5L14 17L21 8L15 19H9Z', '#ef999c'],
  fan: ['M12 21L1 8L7 4L12 3L17 4L23 8Z', 'M4 9L12 19L20 9L12 14ZM11 6H13V10H11Z', '#e14a43'],
  lantern: ['M7 2H17V5L21 9V15L17 19V22H7V19L3 15V9L7 5Z', 'M6 9H18V11H6ZM6 14H18V16H6Z', '#ec3921'],
  charm: ['M10 2H14V5L19 9V22H5V9L10 5Z', 'M12 8L16 13L12 18L8 13Z', '#90449c'],
  flower: ['M9 7L8 3L12 1L16 3L15 7L21 6L23 11L18 14L21 19L16 22L12 18L8 22L3 19L6 14L1 11L3 6Z', 'M10 10H15V15H10Z', '#ff8fac'],
  daruma: ['M2 19L3 10L7 3H17L21 10L22 19L18 22H6Z', 'M6 8L9 6H15L18 8V13H6ZM10 16H14V19H10Z', '#cd3524'],
  cat: ['M4 20V11L3 2L10 6H14L21 2L20 11V20L16 22H8Z', 'M9 12H15L12 15ZM6 17H18V20H6Z', '#fff0d6', '#ff8244'],
  card: ['M2 5H22V19H2Z', 'M4 8H11V15H4ZM13 10H20V12H13Z', '#ffc25c'],
  leaf: ['M12 2L16 10L21 6L19 14L23 15L13 19V23H11V19L1 15L5 14L3 6L8 10Z', 'M11 11H13V17H11Z', '#ed6925'],
  fish: ['M1 12L7 6H13L18 10L23 6V18L18 14L13 18H7Z', 'M8 9H12V15H8Z', '#ff7d37'],
  tea: ['M3 8H21V17L16 21H8L3 17Z', 'M5 9H19V13H5Z', '#c6f4e6', '#74a233'],
  hat: ['M7 5H17L19 12L23 15V18H1V15L5 12Z', 'M6 11H18V14H6Z', '#fbc565', '#cf512d'],
  bell: ['M4 18V15L6 13V8L10 4V2H14V4L18 8V13L21 16V18ZM10 19H14V22H10Z', 'M8 9H10V14H8Z', '#ffbd26'],
  plate: ['M1 12L5 8H19L23 12L19 19H5Z', 'M4 11H9V15H4ZM10 9H15V14H10ZM16 11H20V15H16Z', '#fedca6', '#bd6827'],
}

export function Art({ icon, size = 32 }) {
  const [shape, accent, color, trim = '#fff3d0'] = paths[icon]
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} shapeRendering="crispEdges">
    <path fill={color} stroke="#422c2a" strokeWidth="1.6" fillRule="evenodd" d={shape} />
    <path fill={trim} d={accent} />
    {['cat', 'snow', 'deer', 'daruma'].includes(icon) && <path fill="#382629" d="M8 9h2v2H8ZM14 9h2v2h-2Z" />}
  </svg>
}

// Each scene occupies one horizontal strip of the same atlas.
export function Scene({ place, children, light = 1, weather }) {
  return <div className="jp-scene" data-weather={weather}>
    {typeof place.scene==='string' ? <Landscape icon={place.scene} light={light}/> : <div className="jp-land" style={{ backgroundPosition: 'center ' + [0, 49.7, 100][place.scene] + '%', filter: 'brightness(' + light + ')' + (weather === 'clear' ? ' saturate(1.25)' : '') }} />}
    {children}
  </div>
}

function Landscape({icon,light}) {
  const [sky,ground] = { tower:['#ae89ca','#393766'], deer:['#fed69f','#8bb860'], torii:['#ffa48c','#4e99ad'], snow:['#91b2dc','#edfaff'],shell:['#ffe0ac','#30b9bf'] }[icon]
  return <svg viewBox="0 0 200 100" style={{position:'absolute',inset:0,zIndex:-2,filter:'brightness('+light+')'}}>
    <rect width="200" height="100" fill={sky}/><circle cx="154" cy="24" r="13" fill="#fff3bf"/>
    <path d="M0 55L28 35 48 52 74 29 123 64 159 42 177 54 200 31V100H0Z" fill="#534d76" opacity=".45"/>
    {icon==='tower' && Array.from({length:20},(_,i)=><g key={i} transform={'translate('+10*i+' '+(32+(i*13)%28)+')'}>
      <rect width="9" height="38" fill="#514579"/><path stroke="#ffda92" strokeDasharray="2 3" d="M2 3v30M6 3v30"/></g>)}
    <rect y="65" width="200" height="35" fill={ground}/>
    {Array.from({length:20},(_,i)=><path key={i} stroke="#fff" opacity=".48" d={'M'+(i*43%197)+' '+(68+i*7%30)+'h10'}/>)}
    <g transform="translate(75 25)"><Art icon={icon} size={50}/></g>
  </svg>
}

export function Photo({ photo }) {
  const { x, y, width } = photo.frame
  return <div className="jp-photo" role="img" aria-label={photo.name}>
    <div style={{ width: 10000 / width + '%', left: (50 - x * 100 / width) + '%', top: (50 - y * 100 / width) + '%' }}>
      <Scene place={photo} light={photo.light} weather={photo.weather} />
    </div>
  </div>
}
