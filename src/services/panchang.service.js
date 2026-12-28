'use strict';

const {
  calculateDrikPanchang,
  getMonthlyCalendar,
  getYearlySankrantis,
  getSankrantiInfo,
  getLunarMonthAndAdhikMaas,
  getSunriseSunset,
} = require('./modules/panchangCalendar.module');

function getTodayPanchang(input = new Date()) {
  let options = {};
  if (input instanceof Date) {
    options = { date: input };
  } else if (typeof input === 'object' && input !== null) {
    options = { ...input };
    if (options.date && !(options.date instanceof Date)) {
      options.date = new Date(options.date);
    }
  }
  return calculateDrikPanchang(options);
}

function getPanchangByDate(date, options = {}) {
  const dateObj = date instanceof Date ? date : new Date(date);
  return calculateDrikPanchang({ ...options, date: dateObj });
}

function getMonthlyPanchangCalendar(year, month, options = {}) {
  return getMonthlyCalendar(parseInt(year, 10), parseInt(month, 10), options);
}

function getSankrantis(year, tzOffsetHours = 5.5) {
  return getYearlySankrantis(parseInt(year, 10), tzOffsetHours);
}

module.exports = {
  getTodayPanchang,
  getPanchangByDate,
  getMonthlyPanchangCalendar,
  getSankrantis,
  getSankrantiInfo,
  getLunarMonthAndAdhikMaas,
  getSunriseSunset,
};