import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import { getPizzaOptions } from '../../utils/api';

const EMOJIS = {
  base: ['🫓','🍞','🧀','🌾','🌿'],
  sauce: ['🍅','🥩','🌿','🧄','🌶️'],
  cheese: ['🧀','🧡','🫙','🟡','🌱'],
  vegetable: ['🫑','🍄','🫒','🧅','🌽','🌶️','🥬','🍅'],
};

const getEmoji = (category, index) => EMOJIS[category]?.[index % EMOJIS[category].length] || '🍕';

const STEPS = ['Choose Base', 'Choose Sauce', 'Choose Cheese', 'Add Vegetables'];

const PizzaBuilder = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [options, setOptions] = useState({ bases: [], sauces: [], cheeses: [], vegetables: [] });
  const [loading, setLoading] = useState(true);
  const [selection, setSelection] = useState({
    base: null, sauce: null, cheese: null, vegetables: [],
  });

  useEffect(() => {
    getPizzaOptions()
      .then(({ data }) => setOptions(data))
      .catch(() => toast.error('Failed to load pizza options'))
      .finally(() => setLoading(false));
  }, []);

  const calcTotal = () => {
    let total = 199; // base pizza price
    if (selection.base) total += options.bases.find(b => b._id === selection.base)?.price || 0;
    if (selection.sauce) total += options.sauces.find(s => s._id === selection.sauce)?.price || 0;
    if (selection.cheese) total += options.cheeses.find(c => c._id === selection.cheese)?.price || 0;
    selection.vegetables.forEach(vid => {
      total += options.vegetables.find(v => v._id === vid)?.price || 0;
    });
    return total;
  };

  const canNext = () => {
    if (step === 0) return !!selection.base;
    if (step === 1) return !!selection.sauce;
    if (step === 2) return !!selection.cheese;
    return true;
  };

  const handleNext = () => {
    if (!canNext()) return toast.error('Please make a selection to continue');
    if (step < 3) setStep(step + 1);
    else {
      // Go to order summary
      const summary = {
        selection,
        details: {
          baseName: options.bases.find(b => b._id === selection.base)?.name,
          sauceName: options.sauces.find(s => s._id === selection.sauce)?.name,
          cheeseName: options.cheeses.find(c => c._id === selection.cheese)?.name,
          vegetableNames: selection.vegetables.map(vid => options.vegetables.find(v => v._id === vid)?.name),
        },
        total: calcTotal(),
      };
      navigate('/order-summary', { state: summary });
    }
  };

  const toggleVeg = (id) => {
    setSelection(prev => ({
      ...prev,
      vegetables: prev.vegetables.includes(id)
        ? prev.vegetables.filter(v => v !== id)
        : [...prev.vegetables, id],
    }));
  };

  const renderStep = () => {
    if (loading) return <div className="text-center text-gray" style={{padding:40}}>Loading options...</div>;

    if (step === 0) return (
      <div className="option-grid">
        {options.bases.map((item, i) => (
          <div key={item._id} className={`option-card ${selection.base === item._id ? 'selected' : ''}`}
            onClick={() => setSelection({ ...selection, base: item._id })}>
            <div className="option-emoji">{getEmoji('base', i)}</div>
            <div className="option-name">{item.name}</div>
            <div className="option-price">+₹{item.price}</div>
            <div style={{fontSize:11,color:'#999',marginTop:4}}>Stock: {item.stock}</div>
          </div>
        ))}
      </div>
    );

    if (step === 1) return (
      <div className="option-grid">
        {options.sauces.map((item, i) => (
          <div key={item._id} className={`option-card ${selection.sauce === item._id ? 'selected' : ''}`}
            onClick={() => setSelection({ ...selection, sauce: item._id })}>
            <div className="option-emoji">{getEmoji('sauce', i)}</div>
            <div className="option-name">{item.name}</div>
            <div className="option-price">+₹{item.price}</div>
          </div>
        ))}
      </div>
    );

    if (step === 2) return (
      <div className="option-grid">
        {options.cheeses.map((item, i) => (
          <div key={item._id} className={`option-card ${selection.cheese === item._id ? 'selected' : ''}`}
            onClick={() => setSelection({ ...selection, cheese: item._id })}>
            <div className="option-emoji">{getEmoji('cheese', i)}</div>
            <div className="option-name">{item.name}</div>
            <div className="option-price">+₹{item.price}</div>
          </div>
        ))}
      </div>
    );

    if (step === 3) return (
      <div>
        <p style={{color:'#666',marginBottom:16}}>Select any vegetables you'd like (optional)</p>
        <div className="option-grid">
          {options.vegetables.map((item, i) => (
            <div key={item._id}
              className={`option-card ${selection.vegetables.includes(item._id) ? 'multi-selected' : ''}`}
              onClick={() => toggleVeg(item._id)}>
              <div className="option-emoji">{getEmoji('vegetable', i)}</div>
              <div className="option-name">{item.name}</div>
              <div className="option-price">+₹{item.price}</div>
              {selection.vegetables.includes(item._id) && <div style={{fontSize:18,marginTop:4}}>✅</div>}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>🍕 Build Your Pizza</h1>
          <p>Customise every layer of your perfect pizza</p>
        </div>

        {/* Step indicators */}
        <div className="builder-steps" style={{marginBottom:24}}>
          {STEPS.map((s, i) => (
            <div key={i} className={`step-indicator ${i === step ? 'active' : i < step ? 'done' : ''}`}
              onClick={() => i < step && setStep(i)}>
              {i < step ? '✓ ' : `${i + 1}. `}{s}
            </div>
          ))}
        </div>

        <div className="card">
          <h2 style={{marginBottom:20,fontWeight:700}}>Step {step + 1}: {STEPS[step]}</h2>
          {renderStep()}
        </div>

        {/* Bottom bar */}
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          marginTop:24, padding:'16px 24px', background:'white',
          borderRadius:14, boxShadow:'0 2px 12px rgba(0,0,0,0.08)',
          border:'1px solid #f0f0f0',
        }}>
          <div>
            <div style={{fontSize:13,color:'#666'}}>Total (so far)</div>
            <div style={{fontSize:24,fontWeight:800,color:'#e53e3e'}}>₹{calcTotal()}</div>
          </div>
          <div style={{display:'flex',gap:12}}>
            {step > 0 && (
              <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>← Back</button>
            )}
            <button className="btn btn-primary" onClick={handleNext} style={{minWidth:140}}>
              {step === 3 ? 'Review Order →' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PizzaBuilder;
