import { DatePipe } from "@angular/common";
import { MOIS } from "./constantes";

export class Helper{

    static truncateText(text: String, maxLength: number) {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength>5?maxLength-2:maxLength) + '...' : text;
    }

    static editDate(date: any): any {
        let datePipe = new DatePipe('en-US');
        return datePipe.transform(date, 'yyyy-MM-dd')
    }

    static toTitle(str: string): string {
        return str.split(" ").map(
                                    s => s.charAt(0).toUpperCase() + s.slice(1, s.length)
                                )
                            .join(" ");
    }

    static editDateToMonthDay(date:string):string{
        var date_config_day = new Date(date)
        var new_date= `${date_config_day.getDate().toString().padStart(2, '0')} ${MOIS[date_config_day.getMonth()].label}`;
        return new_date;
    }

    static editTime(time:number|any, time_limit:number=1000):string{
        var time_string =`${time}min`;
        if (time>=time_limit) {
            time_string = `${Math.floor(time/60)}h${Math.floor(time%60)}min`
        }
        return time_string;
    }

    static daysOfMonthInYear(month:number, year:number): number[] {
        const daysInMonth = new Date(year, month, 0).getDate();
        return Array.from({ length: daysInMonth }, (_, i) => i + 1);
    }

}


