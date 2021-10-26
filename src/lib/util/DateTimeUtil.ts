import { DateTime } from 'luxon';
/**
 * 将毫秒时间戳或ts字符串转为DateTime日期对象
 *
 * @param {string} ts 2020-01-01 01:01:01格式的日期字符串或毫秒时间戳
 */
export function transTs2Dt(ts: string | number) {
    if (typeof ts === 'number') {
        return DateTime.fromMillis(ts);
    }
    return DateTime.fromFormat(ts, 'yyyy-LL-dd HH:mm:ss');
}

/**
 * 将日期对象转为2020-01-01 01:01:01格式的ts字符串
 *
 * @param {DateTime | Date} dt 日期对象
 */
export function transDt2Ts(dt: DateTime | Date) {
    if (dt instanceof Date) {
        return DateTime.fromJSDate(dt).toFormat('yyyy-LL-dd HH:mm:ss');
    } else {
        return dt.toFormat('yyyy-LL-dd HH:mm:ss');
    }
}

/**
 * 将日期对象转为2020-01-01 01格式的ts字符串
 * @param {DateTime | Date} dt 日期对象
 */
export function transDt2HourStr(dt: DateTime | Date) {
    if (dt instanceof Date) {
        return DateTime.fromJSDate(dt).toFormat('yyyy-LL-dd HH');
    } else {
        return dt.toFormat('yyyy-LL-dd HH');
    }
}