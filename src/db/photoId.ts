export const PHOTO_PREFIX = 'foto:'

export const photoId = (key: string) => `${PHOTO_PREFIX}${encodeURIComponent(key)}`

export const photoKeyOf = (id: string) => decodeURIComponent(id.slice(PHOTO_PREFIX.length))
