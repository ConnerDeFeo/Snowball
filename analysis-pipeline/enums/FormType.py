from enum import Enum

class FormType(Enum):
    TEN_K = "10-K"
    TEN_Q = "10-Q"
    PROXY = "DEF 14A"
    EIGHT_K = "8-K"
    FORM_4 = "4"
    SC_13D = "SC 13D"
    SCHEDULE_13D = "SCHEDULE 13D"
    TEN_K_A = "10-K/A"
    TEN_Q_A = "10-Q/A"


INSIDER_FORMS = [FormType.FORM_4, FormType.SC_13D, FormType.SCHEDULE_13D]
AMENDMENT_FORMS = [FormType.TEN_K_A, FormType.TEN_Q_A]
