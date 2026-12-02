import './ListadoDirecciones.css';
import ModalDirecciones from '../ModalDirecciones/ModalDirecciones';
import MiniDireccion from '../MiniDireccion/MiniDireccion';
import ClienteService from '../../../../_shared_/controllers/servicios/ClienteService.js';
import useStore from '../../../../../_shared_/controllers/hooks/zustandState/zustandGlobalState.Hook.js';
import { useState } from 'react';

export default function ListadoDirecciones() {
    const cliente = useStore((state) => state.cliente);
    const setCliente = useStore((state) => state.setCliente);
    const direcciones = cliente?.direcciones || [];
    const [indiceEdicion, setIndiceEdicion] = useState(null);

    async function eliminarDireccion(index) {
        if (!cliente || !cliente._id) return false;

        const direccionesActualizadas = direcciones.filter((_, i) => i !== index);
        const respuesta = await ClienteService.actualizarDirecciones(
            cliente._id,
            direccionesActualizadas
        );
        if (!respuesta) return false;

        setCliente({ direcciones: direccionesActualizadas });
        return true;
    }

    return (
        <div className="container">
            <div className="row m-4">
                <div className="col-12">
                    <h2>Mis Direcciones</h2>
                </div>
            </div>

            <div className="row m-5">
                <div className="col-12 d-flex flex-column justify-content-start">
                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                        Direcciones de envío/facturación
                    </span>

                    {direcciones.length === 0 ? (
                        <p>No tienes direcciones guardadas.</p>
                    ) : (
                        direcciones.map((direccion, index) => (
                            <MiniDireccion
                                key={direccion._id || index}
                                direccion={direccion}
                                onDelete={() => eliminarDireccion(index)}
                                onEdit={() => setIndiceEdicion(index)}
                            />
                        ))
                    )}

                    <button type="button" className="btn btn-outline-secondary w-25 m-2" data-bs-toggle="modal" data-bs-target="#modalDirecciones" onClick={() => setIndiceEdicion(null)}>
                        <i className="fa-solid fa-plus"></i> Añade una dirección
                    </button>
                </div>
            </div>


            <ModalDirecciones
                indiceEdicion={indiceEdicion}
                direccionEditar={indiceEdicion === null ? null : direcciones[indiceEdicion]}
            />

        </div>                
    )

}