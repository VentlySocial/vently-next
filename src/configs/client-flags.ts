export const clientFlags = {
    mvp: true,
    launched: true
}

export const isMvp = () => {
    return clientFlags.mvp
}

export const isLaunched = () => {
    return clientFlags.launched
}