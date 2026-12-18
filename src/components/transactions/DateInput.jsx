import { useRef } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { getMonth, getYear } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BREAKPOINTS, useMediaQuery } from "../../hooks/useMediaQuery";
import "react-datepicker/dist/react-datepicker.css";
import "./DateInput.css";

registerLocale("pt-BR", ptBR);

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const YEARS = Array.from(
  { length: getYear(new Date()) - 1989 },
  (_, index) => 1990 + index
);

function CustomHeader({
  date,
  changeYear,
  changeMonth,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled,
  nextMonthButtonDisabled,
}) {
  return (
    <div className="datepicker-header">
      <button
        type="button"
        aria-label="Mês anterior"
        className="datepicker-nav-button"
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
      >
        {"<"}
      </button>

      <select
        aria-label="Ano"
        className="datepicker-select"
        value={getYear(date)}
        onChange={({ target: { value } }) => changeYear(Number(value))}
      >
        {YEARS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <select
        aria-label="Mês"
        className="datepicker-select"
        value={MONTHS[getMonth(date)]}
        onChange={({ target: { value } }) => changeMonth(MONTHS.indexOf(value))}
      >
        {MONTHS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <button
        type="button"
        aria-label="Próximo mês"
        className="datepicker-nav-button"
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
      >
        {">"}
      </button>
    </div>
  );
}

function DateInput({
  name,
  value,
  onChange,
  placeholder,
  className = "",
  minDate,
  maxDate,
  ...props
}) {
  const isMobile = !useMediaQuery(BREAKPOINTS.sm, true);
  const { withPortal = isMobile, ...pickerProps } = props;
  const pickerRef = useRef(null);
  const selectedDate = value ? new Date(value) : null;

  return (
    <DatePicker
      ref={pickerRef}
      selected={selectedDate}
      onChange={(date, event) => {
        // A typed date should dismiss the overlay just like a calendar selection.
        if (withPortal && date && event?.type === "change") {
          pickerRef.current?.setOpen(false, true);
        }
        onChange({
          target: {
            name,
            value: date ? date.toISOString() : "",
          },
        });
      }}
      placeholderText={placeholder}
      dateFormat="dd/MM/yyyy"
      locale="pt-BR"
      calendarStartDay={0}
      renderCustomHeader={(headerProps) => <CustomHeader {...headerProps} />}
      className={`date-input ${className}`}
      minDate={minDate ? new Date(minDate) : undefined}
      maxDate={maxDate ? new Date(maxDate) : undefined}
      strictParsing={withPortal}
      withPortal={withPortal}
      portalId={withPortal ? "datepicker-portal" : undefined}
      isClearable
      {...pickerProps}
    />
  );
}

export default DateInput;