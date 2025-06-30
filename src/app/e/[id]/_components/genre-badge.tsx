const GenreBadge = ({genre}: {genre: string}) => {
    return (
        <div className="w-[117px] h-10 rounded-full p-px bg-gradient-to-r from-[#BABABA] to-[#6E6E6E]">
            <div className="w-full h-full rounded-full bg-[#000] flex items-center justify-center">
                <p className="text-sm font-medium text-white">{genre}</p>
            </div>
        </div>
    )
}

export default GenreBadge