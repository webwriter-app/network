import type { Diagram } from './diagram';
import { Ipv4Address } from './addressing/ipv4-address';
import { Ipv6Address } from './addressing/ipv6-address';
import { MacAddress } from './addressing/mac-address';
import { GraphEdge } from './graph-edge';
import { Net } from './logical-nodes/net';
import { computerNode, mobileNode } from './node-graphics';
import { AccessPoint, Bridge, Hub, Repeater, Router, Switch } from './physical-nodes/connector';
import { Host } from './physical-nodes/host';
import { ConnectionType, PhysicalNode } from './physical-nodes/physical-node';
import { dropIntoNet, setUpGateway } from './subnetting';

/** A host or network device as the data block saves it (`components[]`). */
export type Component = {
    /** Unique id; connections and networks refer to it. */
    id: string;
    /** Label shown under the picture. */
    name: string;
    /** 'computer' or 'mobile' (hosts; only the picture differs), 'router', 'switch', 'bridge', 'accesspoint', 'hub' or 'repeater'. Other values are skipped. */
    type: string;
    /** Centre in scene coordinates; the view fits the diagram when it opens. */
    x: number;
    y: number;

    /** CSS colour of the picture's background. */
    color: string;

    /** The ports in order: the first is port 1. Connections name ports by these numbers. Any number of ports, at least one per link; bridges and repeaters have 2. */
    ports: Port[];
    /** Written by the widget: the id of the connection on each port, '' for a free port. Rebuilt from `connections` on load. */
    portLinks: string[];

    /** Of a host: [router id, number of the router port] that it sends packets for other nets to. */
    defaultGateway?: [string, number] | null;
};

/** A port of a component. */
type Port = {
    /** Label of the port, such as 'eth0'. Kept for hosts and routers; other devices ignore it. */
    name: string;
    /** 'ethernet' or 'wireless'. Switches and hubs use ethernet only; access points use ethernet on port 1 and wireless on the others. */
    type: string;
    /** 'aa:bb:cc:dd:ee:ff', unique in the diagram. A repeated or malformed address is dropped. */
    mac: string;
    /** IPv4 address of a host or router port, unique in the diagram; '127.0.0.1' stands for none. */
    ip4?: string;
    /** IPv6 address; stored but not shown or used. '0:0:0:0:0:0:0:1' stands for none. */
    ip6?: string;
};

/** A cable or radio link as the data block saves it (`connections[]`). */
export type Connection = {
    /** Unique id. */
    id: string;
    /** Id of one end. */
    from: string;
    /** Id of the other end. */
    to: string;
    /** Port number (1-based) on `from`; 0 while no port is assigned. */
    inPort: number;
    /** Port number (1-based) on `to`; 0 while no port is assigned. */
    outPort: number;

    /** CSS colour of the line. */
    color: string;
};

/** An IPv4 net as the data block saves it (`networks[]`), drawn as a box around its members. */
export type Network = {
    /** Unique id. */
    id: string;
    /** Ids of the hosts, devices and subnets inside the net. A subnet must come earlier in `networks`. */
    components: string[];
    /** Ids of the routers on the border of the net; each is connected to a member and not a member itself. */
    gateways: string[];
    /** Written by the widget as 'address /bitmask'; ignored on load. */
    name: string;
    /** Dotted netmask such as '255.255.255.0'. When it disagrees with `bitmask`, the bitmask wins. */
    netmask: string;
    /** Prefix length, 0 to 32. */
    bitmask: number;
    /** Network address with all host bits zero, such as '192.168.1.0'. */
    address: string;

    /** Id of the gateway that hosts of the net fall back to when their default gateway is deleted; defaults to the first gateway. */
    currentDefaultGateway?: string | null;

    /** Position of the net while it has no members; a net with members is drawn around them. */
    x: number;
    y: number;

    /** CSS colour of the box. */
    color: string;
};

export type NetworkData = { components: Component[]; connections: Connection[]; networks: Network[] };

/** Builds the diagram described by the saved data. The diagram is expected to be empty. */
export function loadDiagram(diagram: Diagram, { components, connections, networks }: NetworkData): void {
    components.forEach((c) => {
        const portNames: Map<number, string> = new Map();
        const portConnectionTypes: Map<number, ConnectionType> = new Map();
        const portMacs: Map<number, MacAddress> = new Map();
        const portIpv4s: Map<number, Ipv4Address> = new Map();
        const portIpv6s: Map<number, Ipv6Address> = new Map();

        c.ports.forEach((p, index) => {
            portNames.set(index + 1, p.name);
            portConnectionTypes.set(index + 1, p.type as ConnectionType);
            portMacs.set(index + 1, MacAddress.validateAddress(p.mac, diagram.macDatabase)!);
            portIpv4s.set(index + 1, Ipv4Address.validateAddress(p.ip4 || '', diagram.ipv4Database)!);
            portIpv6s.set(index + 1, Ipv6Address.validateAddress(p.ip6 || '', diagram.ipv6Database)!);
        });

        let component: PhysicalNode;
        switch (c.type) {
            case 'repeater':
                component = new Repeater(c.color, portConnectionTypes, c.name);
                break;
            case 'hub':
                component = new Hub(c.color, c.ports.length, c.name);
                break;
            case 'switch':
                component = new Switch(c.color, c.ports.length, portMacs, c.name);
                break;
            case 'bridge':
                component = new Bridge(c.color, portConnectionTypes, portMacs, c.name);
                break;
            case 'accesspoint':
                component = new AccessPoint(c.color, c.ports.length, portMacs, c.name);
                break;
            case 'router':
                component = new Router(c.color, c.ports.length, portNames, portConnectionTypes, portMacs, portIpv4s, portIpv6s, c.name);
                break;
            case 'computer':
                component = new Host(c.color, computerNode, c.ports.length, portNames, portConnectionTypes, portMacs, portIpv4s, portIpv6s, c.name);
                break;
            case 'mobile':
                component = new Host(c.color, mobileNode, c.ports.length, portNames, portConnectionTypes, portMacs, portIpv4s, portIpv6s, c.name);
                break;
            default:
                return;
        }

        component.id = c.id;

        if (component.layer >= 2) {
            portMacs.forEach((mac) => {
                if (mac != null) MacAddress.addAddressToDatabase(mac, diagram.macDatabase, component.id);
            });
        }
        if (component.layer >= 3) {
            portIpv4s.forEach((ip4) => {
                if (ip4 != null) Ipv4Address.addAddressToDatabase(ip4, diagram.ipv4Database, component.id);
            });
            portIpv6s.forEach((ip6) => {
                if (ip6 != null) Ipv6Address.addAddressToDatabase(ip6, diagram.ipv6Database, component.id);
            });
        }

        if (c.defaultGateway) {
            component.defaultGateway = c.defaultGateway;
        }

        diagram.add(component, c.x, c.y);
    });

    connections.forEach((c) => {
        const from = diagram.node<PhysicalNode>(c.from);
        const to = diagram.node<PhysicalNode>(c.to);
        if (!from || !to) return;

        const edge = new GraphEdge(c.color || '#70e6af', from, to, c.id);
        diagram.addEdge(edge);

        if (c.inPort && c.outPort) {
            GraphEdge.addPorts(edge, c.inPort, c.outPort, diagram);
            setUpGateway(diagram, from.id, to.id, c.inPort);
            setUpGateway(diagram, to.id, from.id, c.outPort);
        }
    });

    networks.forEach((n) => {
        const net = Net.createNet(n.color, n.address, n.netmask, n.bitmask, diagram.ipv4Database, diagram, n.id);
        if (net == null) return;
        diagram.add(net, n.x, n.y);

        n.components.forEach((c) => {
            const component = diagram.node(c);
            if (!component) return;
            component.parent = net.id;
            dropIntoNet(diagram, component, net);
        });

        if (n.currentDefaultGateway) {
            const gateway = diagram.node(n.currentDefaultGateway);
            if (!gateway) return;
            // The gateway's port into this net, not the port of its first connection, which may lead into another net.
            const connection = connections.find(
                (c) =>
                    (c.to === n.currentDefaultGateway && n.components.includes(c.from)) ||
                    (c.from === n.currentDefaultGateway && n.components.includes(c.to))
            );
            if (!connection) return;
            const port = connection.from === n.currentDefaultGateway ? connection.inPort : connection.outPort;
            net.currentDefaultGateway = [n.currentDefaultGateway, port];
        }
    });

    networks.forEach((n) => {
        const net = diagram.node<Net>(n.id);
        if (!net) return;

        n.gateways.forEach((g) => {
            const gateway = diagram.node<Router>(g);
            if (!gateway) return;

            gateway.nets = gateway.nets || [];
            gateway.nets.push(net);
            gateway.setClass('gateway-node', true);

            const connection = connections.find(
                (c) => (c.to === g && n.components.includes(c.from)) || (c.from === g && n.components.includes(c.to))
            );
            if (!connection) {
                net.gateways.set(gateway.id, null!); // add gateway to the net, with undefined port
                return;
            }
            const port = connection.from === g ? connection.inPort : connection.outPort;
            if (port === 0) return;
            const connectedComponent = connection.to === g ? connection.from : connection.to;
            net.gateways.set(gateway.id, port); // add gateway to the net, with port
            setUpGateway(diagram, gateway.id, connectedComponent, port);
        });
    });
}

function portsOf(node: PhysicalNode): Pick<Component, 'ports' | 'portLinks'> {
    const ports: Port[] = [];
    node.portData.forEach((port) => {
        ports.push({
            name: port.get('Name') || 'port',
            type: port.get('Connection Type') || 'ethernet',
            mac: (port.get('MAC') as MacAddress)?.address || '00:00:00:00:00:00',
            ip4: (port.get('IPv4') as Ipv4Address)?.address,
            ip6: (port.get('IPv6') as Ipv6Address)?.address,
        });
    });
    const portLinks: string[] = [];
    node.portLinkMapping.forEach((link) => portLinks.push(link || ''));
    return { ports, portLinks };
}

/** The data the diagram saves in the document. */
export function serializeDiagram(diagram: Diagram): NetworkData {
    const components: Component[] = diagram.physicalNodes().map((node) => {
        const component: Component = {
            id: node.id,
            name: node.name,
            color: node.color,
            type: node.kind,
            x: node.x,
            y: node.y,
            ...portsOf(node),
        };
        if (node.defaultGateway !== undefined) component.defaultGateway = node.defaultGateway;
        return component;
    });

    const connections: Connection[] = [...diagram.edges.values()].map((edge) => ({
        id: edge.id,
        from: edge.source,
        to: edge.target,
        inPort: edge.inPort ?? 0,
        outPort: edge.outPort ?? 0,
        color: edge.color,
    }));

    const networks: Network[] = diagram.nets().map((net) => {
        const network: Network = {
            id: net.id,
            components: diagram.childrenOf(net.id).map((child) => child.id),
            gateways: [...net.gateways.keys()],
            name: net.name,
            netmask: net.netmask,
            bitmask: net.bitmask,
            address: net.networkAddress?.address,
            color: net.color,
            x: net.x,
            y: net.y,
        };
        if (net.currentDefaultGateway) network.currentDefaultGateway = net.currentDefaultGateway[0];
        return network;
    });

    return { components, connections, networks };
}
