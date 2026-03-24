import { createContext, useContext, useState, useEffect } from "react";
import api from "../apiService";

const PropertyContext = createContext(null);

export const PropertyProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /** ✅ جلب بيانات المستخدم عند تحميل التطبيق */
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get(`/auth/user`, { withCredentials: true });
        setUserData(response.data.user);
        console.log("✅ User Data:", response.data.user);
      } catch (error) {
        console.error("❌ Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  /** ✅ جلب قائمة العقارات عند تحميل المستخدم */
  useEffect(() => {
    if (!userData || !userData.databaseName) return;

    const fetchProperties = async () => {
      try {
        const response = await api.get(
          `properties/${userData.databaseName}/properties`,
          { withCredentials: true }
        );
        const propertyList = response.data || [];
        setProperties(propertyList);
        console.log("✅ Properties Data:", propertyList);

        const savedProperty = localStorage.getItem("selectedProperty");
        if (savedProperty) {
          setSelectedProperty(JSON.parse(savedProperty));
        } else if (propertyList.length > 0) {
          selectProperty(propertyList[0]);
        }
      } catch (error) {
        console.error("❌ Error fetching properties:", error);
      }
    };

    fetchProperties();
  }, [userData]);

  /** ✅ تحديث `selectedProperty` ومنع تخزين `undefined` */
  const selectProperty = (property) => {
    if (property) {
      setSelectedProperty(property);
      localStorage.setItem("selectedProperty", JSON.stringify(property));
    }
  };

  /** ✅ عند إضافة عقار جديد، يتم تحديث `properties` و `selectedProperty` */
  const addProperty = async (newProperty) => {
    if (!userData?.databaseName) {
      console.error("❌ Database name is missing. Cannot add property.");
      return;
    }

    try {
      const response = await api.post(
        `properties/${userData.databaseName}/properties`,
        newProperty,
        { withCredentials: true }
      );

      if (!response.data || !response.data.property) {
        throw new Error("❌ Invalid server response. No property data returned.");
      }

      const newAddedProperty = response.data.property;
      const updatedProperties = [...properties, newAddedProperty];

      setProperties(updatedProperties);

      // ✅ تحديد العقار الجديد إذا كان أول عقار يتم إنشاؤه
      if (updatedProperties.length === 1) {
        selectProperty(newAddedProperty);
      }

      console.log("✅ Property added:", newAddedProperty);
    } catch (error) {
      console.error("❌ Error adding property:", error);
    }
  };
 
  return (
    <PropertyContext.Provider
      value={{
        userData,
        properties,
        setProperties,
        selectedProperty,
        setSelectedProperty,
        selectProperty,
        addProperty, // ✅ تم تعريف `addProperty` هنا
        loading,
        error,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperty = () => {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error("useProperty must be used within a PropertyProvider");
  }
  return context;
};
