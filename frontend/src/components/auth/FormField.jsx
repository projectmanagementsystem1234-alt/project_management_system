import React from 'react';

export default function FormField({ id, label, icon: Icon, type = 'text', value, onChange, placeholder, autoComplete, required = true, trailing, ...inputProps }) {
  return <div className="field-group"><label className="field-label" htmlFor={id}>{label}</label><div className="input-wrap">{Icon && <Icon size={18}/>}<input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} required={required} {...inputProps}/>{trailing}</div></div>;
}
