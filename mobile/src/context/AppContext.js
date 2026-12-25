import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [houses, setHouses] = useState([]);
  const [activeHouseId, setActiveHouseId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [bills, setBills] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [simulationItems, setSimulationItems] = useState([]);

  const activeHouse = houses.find((h) => h.id === activeHouseId) || null;

  const loadHouseData = useCallback(async (houseId) => {
    if (!houseId) {
      setBills([]);
      setPurchases([]);
      setProducts([]);
      setSimulationItems([]);
      return;
    }
    const [b, p, prod, sim] = await Promise.all([
      api.getBills(houseId),
      api.getPurchases(houseId),
      api.getProducts(houseId),
      api.getSimulation(houseId),
    ]);
    setBills(b);
    setPurchases(p);
    setProducts(prod);
    setSimulationItems(sim.items || []);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem('@tulipa:token');
        if (token) {
          const [me, cats] = await Promise.all([api.me(), api.getCategories()]);
          setUser(me.user);
          setHouses(me.houses || []);
          setCategories(cats || []);
          if (me.houses?.length > 0) {
            setActiveHouseId(me.houses[0].id);
            await loadHouseData(me.houses[0].id);
          }
        }
      } catch (e) {
        await AsyncStorage.removeItem('@tulipa:token');
      } finally {
        setLoading(false);
      }
    })();
  }, [loadHouseData]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    await AsyncStorage.setItem('@tulipa:token', res.token);
    setUser(res.user);
    setHouses(res.houses || []);
    const cats = await api.getCategories();
    setCategories(cats || []);
    if (res.houses?.length > 0) {
      setActiveHouseId(res.houses[0].id);
      await loadHouseData(res.houses[0].id);
    } else {
      setActiveHouseId(null);
    }
  };

  const register = async (name, email, password) => {
    const res = await api.register({ name, email, password });
    await AsyncStorage.setItem('@tulipa:token', res.token);
    setUser(res.user);
    setHouses([]);
    setActiveHouseId(null);
    const cats = await api.getCategories();
    setCategories(cats || []);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('@tulipa:token');
    setUser(null);
    setHouses([]);
    setActiveHouseId(null);
    setBills([]);
    setPurchases([]);
    setProducts([]);
    setSimulationItems([]);
  };

  const createHouse = async (name) => {
    const house = await api.createHouse(name);
    setHouses((prev) => [...prev, house]);
    setActiveHouseId(house.id);
    await loadHouseData(house.id);
    return house;
  };

  const switchHouse = async (houseId) => {
    setActiveHouseId(houseId);
    await loadHouseData(houseId);
  };

  const refreshHouseData = async () => {
    if (activeHouseId) await loadHouseData(activeHouseId);
  };

  return (
    <AppContext.Provider
      value={{
        loading,
        user,
        houses,
        activeHouse,
        categories,
        bills,
        purchases,
        products,
        simulationItems,
        login,
        register,
        logout,
        createHouse,
        switchHouse,
        refreshHouseData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
