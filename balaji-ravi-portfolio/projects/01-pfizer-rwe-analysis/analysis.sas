/* Pfizer RWE Analysis - portfolio template
   NOTE: No confidential/client data is included. Replace LIBNAME/table names
   with approved study datasets only inside the authorised environment. */
options mprint mlogic symbolgen;
%macro drug_utilization(in=, out=);
  proc sql;
    create table &out. as
    select treatment, count(distinct patient_id) as patients,
           mean(fill_rate) as mean_fill_rate
    from &in.
    group by treatment;
  quit;
%mend;
%drug_utilization(in=study.drug_utilization, out=work.summary);
proc print data=work.summary; run;
