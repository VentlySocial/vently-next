import { Calendar } from "lucide-react"

const DateDetails = ({start_date, end_date}: {start_date: Date, end_date?: Date}) => {
    console.log(start_date)
    return (
        <div className="flex gap-[16px]">
        <Calendar className="w-[32px] h-[32px] text-[#A3A3A3]" />
        <div className="flex flex-col gap-[1px]">
        <p className="font-sans text-lg font-medium text-muted-foreground">{start_date.toDateString()}</p>
            <p className="font-sans text-lg font-medium text-muted-foreground">{start_date.getHours().toString().padStart(2, '0') + ':' + start_date.getMinutes().toString().padStart(2, '0') + ' ' + (start_date.getHours() >= 12 ? 'PM' : 'AM')}</p>
        </div>
    </div>
    )
}

export default DateDetails