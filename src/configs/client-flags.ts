export const clientFlags = {
    mvp: true,
    launched: false
}

export const isMvp = () => {
    return clientFlags.mvp
}

export const isLaunched = () => {
    return clientFlags.launched
}