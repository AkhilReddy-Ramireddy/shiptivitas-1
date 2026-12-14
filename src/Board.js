import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

const lanes = [
  { status: 'backlog', name: 'Backlog' },
  { status: 'in-progress', name: 'In Progress' },
  { status: 'complete', name: 'Complete' },
];

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      clients: {
        backlog: this.getClients(),
        'in-progress': [],
        complete: [],
      }
    };
    this.swimlanes = lanes.map(() => React.createRef());
  }

  componentDidMount() {
    this.drake = Dragula(this.swimlanes.map(ref => ref.current), {
      revertOnSpill: true,
    });

    let originalSibling;
    this.drake.on('drag', card => {
      originalSibling = card.nextElementSibling;
    });

    this.drake.on('drop', (card, target, source) => {
      const id = card.dataset.id;
      const targetStatus = target.dataset.status;
      const sourceStatus = source.dataset.status;
      const nextCard = card.nextElementSibling;
      const siblingId = nextCard && nextCard.dataset.id;

      // Restore the DOM before React renders the new position from state.
      source.insertBefore(card, originalSibling);

      this.setState(({ clients }) => {
        const movedClient = clients[sourceStatus].find(client => client.id === id);
        const remainingClients = clients[sourceStatus].filter(client => client.id !== id);
        const destination = source === target ? remainingClients : [...clients[targetStatus]];
        const dropIndex = siblingId
          ? destination.findIndex(client => client.id === siblingId)
          : destination.length;

        destination.splice(dropIndex, 0, movedClient);
        return {
          clients: {
            ...clients,
            [sourceStatus]: remainingClients,
            [targetStatus]: destination,
          },
        };
      });
    });
  }

  componentWillUnmount() {
    this.drake.destroy();
  }
  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix'],
      ['6','Boehm and Sons','Automated Systematic Paradigm'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude'],
      ['10','Romaguera Inc','Managed Foreground Toolset'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
    }));
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            {lanes.map(({ status, name }, index) => (
              <div className="col-md-4" key={status}>
                <Swimlane
                  name={name}
                  status={status}
                  clients={this.state.clients[status]}
                  dragulaRef={this.swimlanes[index]}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
}
