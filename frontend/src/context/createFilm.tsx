import React, { createContext, useContext, useRef, useState } from "react";

export const GlobalContextToCreateFilm = createContext({} as any);

const useGlobalContextToCreateFilm = () => {
    return useContext(GlobalContextToCreateFilm);
}

const INIT_STATE = {
    story: "",
    characters: [],
    background: "",
    expression: "",
    remixVideos: [],
    videoOutput: "",
    videoOutputUrl: "",
    videoOutputThumbnail: "",
    videoOutputThumbnailUrl: "",
}

const GlobalProviderToCreateFilm = ({ children }: any) => {

    const [state, setState] = useState(INIT_STATE);
    const stateRef = useRef(state);

    const update = (newState: any) => {
        setState((prevState: any) => {
            const updatedState = { ...prevState, ...newState }
            stateRef.current = updatedState;
            return updatedState;
        });
    }

    const updateWithFunction = (newState: any) => {
        setState((prevState: any) => {
            const updatedState =
                typeof newState === "function"
                    ? newState(prevState)
                    : { ...prevState, ...newState };

            stateRef.current = updatedState;
            return updatedState;
        });
    };

    return (
        <GlobalContextToCreateFilm.Provider
            value={{ state, stateRef, update, updateWithFunction }}
        >
            {children}
        </GlobalContextToCreateFilm.Provider>

    )
}

export { useGlobalContextToCreateFilm, GlobalProviderToCreateFilm };
