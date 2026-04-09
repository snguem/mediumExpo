import { endOfMonth, format } from "date-fns";
import { parse } from "date-fns/parse";

export class SpecificHelper{

    getLastDayOfMonth(yearMonth: string): string {
        if (!yearMonth) return '';
        const date = parse(yearMonth+"-01", 'yyyy-MM-dd', new Date());
        return format(endOfMonth(date), 'yyyy-MM-dd');
    }
}
