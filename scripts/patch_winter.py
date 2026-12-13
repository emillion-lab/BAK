#!/usr/bin/env python3
"""Еднократен патч 13.12.2026: лента, часова зона, театри, SEV часове."""
import sys

s = open('app.js', encoding='utf-8').read()
if 'function sofH(' in s:
    print('вече приложен'); sys.exit(0)

def sub(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (old, n)
    s = s.replace(old, new)

# 1 лентата
sub("const sc = computeScores(new Date().getHours());",
    "const sc = computeScores(new Date().getHours()).scores;")

# 2 часова зона
sub("function showAirportSchedule() {",
    "// Час и отместване за София (лятно/зимно), вместо твърдо UTC+3\n"
    "function sofH(d){ return +new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Sofia',hour:'2-digit',hourCycle:'h23'}).format(d); }\n"
    "function sofOffMs(ts){ var d=new Date(ts); return ((sofH(d)-d.getUTCHours()+24)%24)*3600000; }\n\n"
    "function showAirportSchedule() {")
sub("((now.getUTCHours()+3)%24)*60", "sofH(now)*60")
sub("(Date.now()+3*3600000)/86400000", "(Date.now()+sofOffMs(Date.now()))/86400000")
sub("(f.exitFromTs+3*3600000)/86400000", "(f.exitFromTs+sofOffMs(f.exitFromTs))/86400000")
sub("(tFirst.getUTCHours()+3)%24", "sofH(tFirst)")
sub("(tLast.getUTCHours()+3)%24", "sofH(tLast)")
sub("(new Date(t.getTime()+(exitFirst+exitLast)/2*60000).getUTCHours()+3)%24",
    "sofH(new Date(t.getTime()+(exitFirst+exitLast)/2*60000))")
sub("(s.getUTCHours()+3)%24", "sofH(s)")
sub("(t.getUTCHours()+3)%24", "sofH(t)")
sub("+':00+03:00')", "+':00')", 4)   # open-meteo връща местно време

# 3 театри: взима днешния ден от d.days
sub("var today=new Date().toISOString().slice(0,10);\n      if(d.date!==today || !d.events || !d.events.length) return;",
    "var today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Sofia'}).format(new Date());\n"
    "      var list=(d.days&&d.days[today]) || (d.date===today ? d.events : null);\n"
    "      if(!list || !list.length) return;\n"
    "      d.events=list;")

# 4 SEV записва местен час с +03:00 целогодишно
sub("var s=new Date(e.start).getTime();\n        return {n:e.name",
    "var s=new Date(String(e.start).replace(/\\+03:00$/,'')).getTime();\n        return {n:e.name")

h = open('index.html', encoding='utf-8').read()
assert 'app.js?v=20261013s91069' in h
open('app.js', 'w', encoding='utf-8').write(s)
open('index.html', 'w', encoding='utf-8').write(
    h.replace('app.js?v=20261013s91069', 'app.js?v=20261213a'))
print('OK')
