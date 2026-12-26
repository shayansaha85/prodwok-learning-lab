const SHEET_REF = String.raw`
# Basics
@arithmetic=Arithmetic | calculate with cells and numbers | =A1+B1
+ - * / :: add, subtract, multiply, divide
^ :: to the power of
( ) :: do this part first
$ =D2*E2 :: Units times price
$ =(D2+D3)/2 :: Brackets first
! Every formula starts with an equals sign.
@reference=Cell references | point to a cell or a range | A1, A1:B5
A1 :: one cell
A1:A9 :: a column of cells
A1:C9 :: a block
A:A :: the whole column
$ =D2 :: Copy another cell's value
$ =SUM(D2:E3) :: A block of four cells
@absolute=$ in references | keep part of a reference fixed when you fill or copy | $A$1
$A$1 :: always this cell
A$1 :: the row stays, the column moves
$A1 :: the column stays, the row moves
$ =F2/SUM(F$2:F$8) :: Share of the total. Fill it down and the range stays
! In Excel, press F4 while typing a reference to add the $ signs.
@fill=Fill down | copy a formula to the cells below | select, then Fill down
$ G2: =D2*2 ;; G3: =D3*2 ;; G4: =D4*2 :: This is what filling G2 down produces
@percent=Percentages | work with parts of a whole | 18% is 0.18
$ =E2*(1+18%) :: Add 18%
$ =E2*(1-10%) :: Take 10% off
$ =(E3-E2)/E2 :: Change from one to the other, as a share
@compare=Comparisons | ask a true or false question | =A1>B1
= <> :: equal, not equal
< > <= >= :: smaller, larger
$ =D2>10 :: TRUE or FALSE
$ =B2="north" :: Capitals don't matter
@errors=Error messages | what each one means | #N/A
#DIV/0! :: divided by zero or an empty cell
#N/A :: a lookup found nothing
#NAME? :: a misspelled function, or text without quotes
#REF! :: a cell that no longer exists
#VALUE! :: text where a number was needed
#NUM! :: an impossible number
#CIRC! :: the formula depends on itself (Excel shows a warning)
$ =D2/0 :: See one

# Totals
@SUM | add numbers | =SUM(range)
$ =SUM(F2:F8) :: Total sales
@AVERAGE | the average of numbers | =AVERAGE(range)
$ =AVERAGE(D2:D8) :: Empty cells are skipped
@min-max=MIN, MAX | the smallest and largest | =MAX(range)
$ =MAX(F2:F8) :: Largest sale
$ =MIN(F2:F8) :: Smallest sale
@count=COUNT, COUNTA | how many cells have numbers, or anything | =COUNT(range)
COUNT :: numbers only
COUNTA :: anything not empty
COUNTBLANK :: empty cells
$ =COUNTA(B2:B20) :: How many rows are filled in?
@MEDIAN | the middle value | =MEDIAN(range)
$ =MEDIAN(F2:F8) :: Less affected by one huge number than the average
@large-small=LARGE, SMALL | the 2nd, 3rd or any largest or smallest | =LARGE(range, position)
$ =LARGE(F2:F8,2) :: Second largest
@RANK | a number's position in a list | =RANK(number, range)
$ =RANK(F2,F$2:F$8) :: 1 is the largest
@SUMPRODUCT | multiply pairs, then add them up | =SUMPRODUCT(range, range)
$ =SUMPRODUCT(D2:D8,E2:E8) :: Total without a helper column

# Conditions
@IF | choose between two answers | =IF(test, if true, if false)
$ =IF(D2>=10,"Big","Small") :: Text goes in quotes
@IFS | test several things in order | =IFS(test, answer, test, answer, ...)
$ =IFS(D2>=20,"A",D2>=10,"B",TRUE,"C") :: TRUE at the end catches the rest
@and-or=AND, OR, NOT | combine tests | =AND(test, test)
$ =AND(D2>10,B2="North") :: Both must be true
$ =OR(B2="North",B2="East") :: One is enough
@SWITCH | match one value against a list | =SWITCH(value, match, answer, ..., otherwise)
$ =SWITCH(B2,"North","N","South","S","?") :: Shorter than many IFs
@COUNTIF | count cells that match | =COUNTIF(range, condition)
"North" :: exact text
">10" :: a comparison, in quotes
"N*" :: starts with N
$ =COUNTIF(B2:B8,"North") :: Sales in the North
$ =COUNTIF(D2:D8,">5") :: More than 5 units
@SUMIF | add up the rows that match | =SUMIF(where to look, condition, what to add)
$ =SUMIF(C2:C8,"Lamp",F2:F8) :: Money from lamps
@SUMIFS | add up with several conditions | =SUMIFS(what to add, range, condition, range, condition)
COUNTIFS, AVERAGEIFS, MAXIFS, MINIFS :: work the same way
$ =SUMIFS(F2:F8,B2:B8,"North",D2:D8,">5") :: Both must match
$ =COUNTIFS(B2:B8,"South",C2:C8,"Mug") :: Count instead
! In SUMIFS the column to add comes first. In SUMIF it comes last.
@AVERAGEIF | average the rows that match | =AVERAGEIF(range, condition, values)
$ =AVERAGEIF(C2:C8,"Mug",D2:D8) :: Average units for mugs
@IFERROR | show something else instead of an error | =IFERROR(formula, otherwise)
$ =IFERROR(D2/0,"n/a") :: Tidy, but it hides every error
! For lookups, IFNA is safer, because it hides only "not found".

# Lookups
@XLOOKUP | find a value and return its match from another column | =XLOOKUP(find, where to look, what to return, if not found)
$ =XLOOKUP("Backpack",C2:C8,E2:E8) :: Its price
$ =XLOOKUP("Pen",C2:C8,E2:E8,"No such product") :: Your own message
! It needs Excel 2021, Microsoft 365, Google Sheets or LibreOffice 24.8. Older versions use VLOOKUP.
@VLOOKUP | find a value in the first column, return one to its right | =VLOOKUP(find, table, column number, FALSE)
FALSE :: exact match. You nearly always want this
$ =VLOOKUP("Lamp",C2:E8,3,FALSE) :: The 3rd column of the table
! Leaving out FALSE can give wrong answers without any warning.
@index-match=INDEX and MATCH | a lookup that works in any direction | =INDEX(answers, MATCH(find, where, 0))
MATCH :: gives the position
INDEX :: gives the cell at a position
$ =INDEX(B2:B8,MATCH("Backpack",C2:C8,0)) :: Looks to the left
@CHOOSE | pick from a list by number | =CHOOSE(number, first, second, ...)
$ =CHOOSE(2,"red","green","blue") :: The second one

# Text
@join-text=& and TEXTJOIN | join text together | =A1&" "&B1
$ =C2&" in "&B2 :: Join with &
$ =TEXTJOIN(", ",TRUE,C2:C8) :: A whole range, skipping empty cells
@trim-case=TRIM, PROPER, UPPER, LOWER | clean up spaces and capitals | =TRIM(text)
$ =PROPER(TRIM("  asha   RAO ")) :: Asha Rao
@left-right=LEFT, RIGHT, MID | take part of a text | =LEFT(text, count)
MID(text, start, count) :: from the middle
$ =LEFT(C2,3) :: First three letters
$ =MID("AB-123",4,3) :: From the 4th character
@LEN | count characters | =LEN(text)
$ =LEN(C2) :: Spaces count too
@SUBSTITUTE | replace part of a text | =SUBSTITUTE(text, old, new)
$ =SUBSTITUTE("555-0142","-","") :: Remove the dash
@find=FIND, SEARCH | the position of one text in another | =FIND(what, text)
SEARCH :: ignores capitals
$ =LEFT("asha@example.com",FIND("@","asha@example.com")-1) :: Everything before the @
@TEXT | show a number or date in a chosen format | =TEXT(value, format)
"#,##0.00" :: thousands and 2 decimals
"0%" :: percentage
"d mmm yyyy" :: a date
$ =TEXT(1234567.891,"#,##0.00") :: With separators
$ =TEXT(A2,"dddd") :: The day of the week
! The result is text, so you can't add it up afterwards.

# Numbers
@ROUND | round to a number of decimals | =ROUND(number, decimals)
ROUNDUP, ROUNDDOWN :: always up, always down
$ =ROUND(F2/7,2) :: Two decimals
$ =ROUND(1234,-2) :: To the nearest hundred
@MOD | the remainder after dividing | =MOD(number, divisor)
$ =MOD(17,5) :: Prints 2
@PMT | the regular payment on a loan | =PMT(rate for each period, number of periods, amount)
$ =PMT(9%/12,36,500000) :: Monthly payment on 500000 over 3 years at 9% a year. Money you pay out is negative
@RANDBETWEEN | a random whole number | =RANDBETWEEN(low, high)
$ =RANDBETWEEN(1,6) :: Roll a die. It changes on every edit

# Dates
@TODAY | today's date | =TODAY()
$ =TODAY() :: Always up to date
$ =TODAY()-A2 :: Days since a date
@DATE | build a date | =DATE(year, month, day)
YEAR, MONTH, DAY :: take a date apart
$ =DATE(2026,12,31) :: Avoids confusion over the order of day and month
$ =MONTH(A5) :: The month as a number
@edate=EDATE, EOMONTH | move by whole months | =EDATE(date, months)
EOMONTH(date, 0) :: the last day of that month
$ =EDATE(A2,3) :: Three months later
$ =EOMONTH(A5,0) :: End of that month
@NETWORKDAYS | working days between two dates | =NETWORKDAYS(start, end)
WORKDAY(start, n) :: the date n working days later
$ =NETWORKDAYS(A2,A8) :: Monday to Friday, both ends included
@DATEDIF | whole years, months or days between dates | =DATEDIF(start, end, unit)
"Y" "M" "D" :: years, months, days
$ =DATEDIF(DATE(1995,6,15),DATE(2026,3,1),"Y") :: Someone's age
@WEEKDAY | the day of the week as a number | =WEEKDAY(date, 2)
2 :: Monday is 1, Sunday is 7
$ =WEEKDAY(A2,2) :: 6 and 7 are the weekend
`;
if (typeof module !== 'undefined') module.exports = { SHEET_REF };
