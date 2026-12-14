import { avatars } from '../../../shared/data/characters.js'

export default function CharacterAvatar({ avatarId, className = '' }) {
  const avatar = avatars.find(({ id }) => id === avatarId) ?? avatars[0]
  return <img className={'avatar ' + className} src={avatar.image} alt="" width="64" height="64" />
}
